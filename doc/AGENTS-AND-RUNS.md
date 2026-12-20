# Agents and execution

**第 1 部分** · [第 2 部分](AGENTS-AND-RUNS-2.md)

- [Agent Artifact Upload Workflow](#source-doc-agent-artifacts)
- [Agent cryptographic identity](#source-doc-agent-identity)
- [Agent Companies Spec Inventory](#source-doc-agentcompanies-spec-inventory)
- [Adding a harness to Paperclip Runner](#source-doc-runner-integration-playbook)
- [ACP run lifecycle](#source-doc-acp-run-lifecycle)
- [Agent complaints and suggestions](#source-doc-agent-commentary)
- [Agent configuration YAML](#source-doc-agent-configuration-yaml)
- [Persistent agent files](#source-doc-agent-files)
- [Legacy instruction revision compatibility](#source-doc-agent-instruction-revisions)
- [Individual agent interaction permissions](#source-doc-agent-interaction-permissions)
- [Company agent observability](#source-doc-agent-observability)
- [Agent personas](#source-doc-agent-personas)
- [Dependency wakes and deliberate stops](#source-doc-dependency-wake-recovery)
- [GitHub identity during agent execution](#source-doc-execution-github-identity)
- [Company fast responses](#source-doc-fast-responses)
- [Heartbeat and background work internals](#source-doc-heartbeat-internals)
- [Restricted evidence for manual AWS E2E runs](#source-doc-manual-e2e-private-evidence)

<a name="source-doc-agent-artifacts"></a>

## Agent Artifact Upload Workflow

来源 `doc/AGENT-ARTIFACTS.md`

<a name="source-doc-agent-artifacts--agent-artifact-upload-workflow"></a>

### Agent Artifact Upload Workflow

Generated files that a board user or reviewer should inspect as deliverables
must be attached to the Paperclip issue before the agent chooses a final
disposition. A local workspace path is not enough, because cloud users and
reviewers often cannot access the agent's disk.

<a name="source-doc-agent-artifacts--read-attached-files-in-native-runs"></a>

#### Read attached files in native runs

Native runs receive readable paths for the exact files admitted in their
current wake. A compatible remote Runner downloads files over HTTPS from the
configured tenant origin using short-lived grants. The tenant verifies each
grant against the live run and the exact authorized attachment. Runner verifies
the size and SHA-256 and clears its local copy at turn end. Linux SSH and
command-backed sandbox targets can also stage files through their bound
transport when Runner download is unavailable. Image inputs must be opened
with the provider's image-capable file reader.

The same paths support authorized historical external-chat reads. Their
existing conversation and source-comment checks still apply. External-chat
history tools grant access only within the authorized conversation.
Plugin Runner tasks require a compatible Runner build and HTTPS access to
the tenant download endpoint.

Temporary slots are isolated per staging operation. Cleanup clears the verified
file after the turn and refuses symlinks or replacement files. Abrupt controller
or remote-host failure can interrupt cleanup; sandbox disposal remains the
backstop for ephemeral environments. Retained provider sessions and checkpoints
keep their existing format and identity across this change.

<a name="source-doc-agent-artifacts--upload-files-from-a-task"></a>

#### Upload files from a task

People can open the task's Artifacts tab and use the upload icon, or drop files
anywhere in the panel, including its header and existing artifact cards. Uploads
save directly to the task. They do not send a message, assign an agent, or
release a pause hold. Files from people and agents appear together in Artifacts.

Markdown imports create task documents. Repeated filenames get a new document
key instead of replacing an existing revision.
Hidden system keys and artifact-review prefixes are reserved; imports with
those filenames receive a visible upload document key. Other supported files use
the existing attachment API and its type and size limits. Failed uploads show
an inline Retry action while successful files remain available.

<a name="source-doc-agent-artifacts--native-runner"></a>

#### Native runner

When `register_deliverable` is available, use it for files in the bound local or
remote workspace. Supply a workspace-relative `contentRef`, basename `filename`,
`contentType`, exact `byteSize` and SHA-256, `title`, and a stable `idempotencyKey`.
The tool verifies the file, stores an attachment and artifact work product, and
binds it to the response. Generic API tools and a legacy API key are unnecessary.

`register_deliverable` stores the file on its current task. A completion report
can also cite a file on a direct child task that is done, because the child's
own completion verified that file. A parent that delegated a file to a child
links the child's file and does not register a copy. The child's file does not
count as delivery of a file that the parent's own request names.

Named JSON file outputs and explicit publication requests require the same
verified delivery evidence as other file outputs. A saved summary document does
not replace a requested downloadable JSON file. Reading JSON inputs or discussing
their contents inline does not by itself require a file attachment.
JSON output intent is recognized from a direct filename or an explicit output
destination. Ambiguous descriptions of input files joined by `to` remain text
requests; use `as`, `into`, or an explicit output file when an artifact is required.
A `Deliverable:` or `Deliverables` label also states the output. A file named
on that line, or in the list directly below it (blank lines between items are
allowed), is a requested file. This includes relative paths such as
`dist/index.html` and web page files such as `index.html` and `styles.css`.
Items that describe a repository change, pull request, commit, or branch do
not count, nor do files named as inputs (`a comparison of input.csv and
baseline.csv`), files the item forbids (`do not create report.pdf`), files to
be edited in place (`update styles.css`) unless the item also asks to publish
them, files to be written inline in the reply (`index.html and styles.css inline
in the reply`), or items that say no files are created. An inline or no-upload
instruction about another output in the same item does not cancel a named file
(`index.html and a short summary in the reply`).

The completion gate permits a narrow sentence-bound exception for one requested
file when the following sentence explicitly qualifies it, for example:
`Write memory.txt. This is personal memory, not a task deliverable.` or
`Write internal-proof.txt. This is an internal verification file, not a deliverable.`
Each qualifier applies to one file in the immediately preceding request sentence.
Separate file requests can each qualify when each has its own following qualifier.
Multiple files requested in one sentence, unqualified report requests, and explicit
attachment/download requests still need verified accessible publication evidence. Saying only “for internal verification”
does not establish this exception. Expected denied native writes in a negative
test are separately recognized as denied attempts, not requested deliverables.

Wait for the receipt. It includes `attachmentId`, `contentPath`, and
`downloadPath`, along with the existing command, revision, entity references,
and disposition. Reuse the original key after an ambiguous result. A receipt
confirms storage and response binding in Paperclip; it does not confirm delivery
to an external chat provider. If registration fails, use the returned error to
resolve the failure or explain the limitation; do not describe a workspace path
as an uploaded file.

With workspace-relative file access, create or copy task deliverables into the
directory returned by `get_workspace.cwd` before registration. `AGENT_HOME`
holds personal instructions and memory. If registration reports a missing
workspace file, copy the file to that task directory and retry with a relative
`contentRef`.

<a name="source-doc-agent-artifacts--legacy-adapters"></a>

#### Legacy adapters

Use Bash to run the helper bundled with the Paperclip skill from the repo root; installed skill files may not retain executable permissions:

```sh
bash skills/paperclip/scripts/paperclip-upload-artifact.sh path/to/output.webm \
  --title "Walkthrough render" \
  --summary "Rendered walkthrough for review"
```

The helper uses the authenticated Paperclip API from the current heartbeat
environment:

- `PAPERCLIP_API_URL`
- `PAPERCLIP_API_KEY`
- `PAPERCLIP_COMPANY_ID`
- `PAPERCLIP_TASK_ID`
- `PAPERCLIP_RUN_ID`

It uploads the file to
`POST /api/companies/{companyId}/issues/{issueId}/attachments` and creates an
artifact work product on `POST /api/issues/{issueId}/work-products` by default.
The command prints issue-safe markdown links for the final task comment.

<a name="source-doc-agent-artifacts--task-artifact-presentation"></a>

#### Task artifact presentation

Existing and newly arriving agent attachments, work products, and documents add
the task's Artifacts tab without selecting it, opening the side panel or mobile
drawer, or changing the current document/file link. If the pane is closed, the
tab is available when the user opens it. This uses stored object IDs, so it works
with either runner. Uploading a file and registering its work product counts as
one arrival. Revisions and repeated query refreshes preserve dismissed tabs and
the user's selection. Plans retain their existing Plan-tab behavior;
unregistered user input attachments remain in the conversation.

<a name="source-doc-agent-artifacts--uploaded-artifacts-vs-workspace-files"></a>

#### Uploaded Artifacts vs Workspace Files

Use uploaded artifacts for deliverables: videos, PDFs, screenshots, archives,
reports, rendered HTML, or any file the board should inspect without needing the
agent's checkout. Attachment-backed artifact work products set `type` to
`artifact` and `provider` to `paperclip`, with metadata canonicalized from the
uploaded `attachmentId`.

Use `workspace_file` metadata only for important files that intentionally remain
in a project or execution workspace, such as source files, committed markdown
plans, or generated files whose meaning depends on the checkout. Workspace-only
references are useful signposts, but they are not durable uploads.

Expected work product metadata shape:

```json
{
  "resourceRef": {
    "kind": "workspace_file",
    "issueId": "<issue-id>",
    "workspaceKind": "execution_workspace",
    "workspaceId": "<execution-workspace-id>",
    "relativePath": "doc/plans/example.md",
    "line": 1,
    "column": 1,
    "displayPath": "doc/plans/example.md:1:1"
  }
}
```

`workspaceKind` is `execution_workspace` or `project_workspace`. `line` and
`column` are optional. `relativePath` must be relative to that workspace root;
do not store host-local absolute paths as workspace references.

Workspace file links resolve only inside registered Paperclip workspaces. The
default target is the current issue's execution workspace first, then its
project workspace. A link may target another same-company project workspace only
when it carries both that `projectId` and `workspaceId`. Paperclip does not
resolve arbitrary machine-wide filesystem paths, absolute host paths, home
paths, or relative paths that escape the selected workspace.

<a name="source-doc-agent-artifacts--completion-pattern"></a>

#### Completion Pattern

When a task produces a user-inspectable deliverable file:

1. Generate and verify the file locally.
2. Upload it with `skills/paperclip/scripts/paperclip-upload-artifact.sh`.
3. Keep the artifact work product unless the file is incidental; pass
   `--no-work-product` only for supporting files that should not be promoted.
4. Link the printed attachment URL in the final issue comment.
5. Then set the final issue status.

For a response that is explicitly intended for an external chat conversation,
also pass each intended file with `paperclipai issue comment --attachment-id
<id>`. Paperclip binds only those exact uploaded files to that comment; other
task attachments remain internal.

Final comments should name and link the uploaded artifact or work product, not
just the local filesystem path. For workspace-only files, include the work
product title and recorded relative path. Local paths can be included as
diagnostic context, but they cannot be the only access path. Browse/search is a
fallback for recovering workspace files when the issue link or chip is not
available, not the preferred way to deliver files to users.

<a name="source-doc-agent-artifacts--video-examples"></a>

#### Video Examples

Upload an `.mp4` render:

```sh
bash skills/paperclip/scripts/paperclip-upload-artifact.sh dist/demo.mp4 \
  --title "Demo video render" \
  --summary "MP4 render for board review"
```

Upload a `.webm` render:

```sh
bash skills/paperclip/scripts/paperclip-upload-artifact.sh out/walkthrough.webm \
  --title "Walkthrough video" \
  --summary "WebM walkthrough render"
```

The helper detects `.mp4`, `.webm`, and `.mov` content types. If a renderer uses
an unusual extension, pass the MIME type explicitly:

```sh
bash skills/paperclip/scripts/paperclip-upload-artifact.sh render.bin \
  --title "Demo video render" \
  --content-type video/mp4
```

<a name="source-doc-agent-artifacts--direct-api-pattern"></a>

#### Direct API Pattern

If the helper is unavailable, use the same API shape:

```sh
curl -sS -X POST \
  "$PAPERCLIP_API_URL/api/companies/$PAPERCLIP_COMPANY_ID/issues/$PAPERCLIP_TASK_ID/attachments" \
  -H "Authorization: Bearer $PAPERCLIP_API_KEY" \
  -H "X-Paperclip-Run-Id: $PAPERCLIP_RUN_ID" \
  -F 'file=@"dist/demo.mp4";type=video/mp4'
```

Then create a work product when the uploaded file is the deliverable:

```sh
curl -sS -X POST \
  "$PAPERCLIP_API_URL/api/issues/$PAPERCLIP_TASK_ID/work-products" \
  -H "Authorization: Bearer $PAPERCLIP_API_KEY" \
  -H "X-Paperclip-Run-Id: $PAPERCLIP_RUN_ID" \
  -H "Content-Type: application/json" \
  --data-binary @artifact-work-product.json
```

Use `type: "artifact"`, `provider: "paperclip"`, and metadata containing the
uploaded `attachmentId`. The server canonicalizes `contentType`, `byteSize`,
`contentPath`, `openPath`, `downloadPath`, and `originalFilename`.

The optional `executionWorkspaceId` on work-product create and update requests
must identify an execution workspace in the same company. A project workspace
ID is a different identifier and cannot be used here. Omit the field when no
execution workspace is available, or send `null` to clear an existing link.
Invalid references return `422` without changing the work product or the current
primary product.

<a name="source-doc-agent-artifacts--verification"></a>

#### Verification

The file-delivery integration suite runs the real helper through queue and
HTTP/2 gateways against a disposable API, database, and storage. It also tests
native registration with generic API tools disabled, duplicate retries, Unicode
filenames, company isolation, and downloads after deleting the workspace.

```sh
pnpm exec vitest run server/src/__tests__/file-delivery-bridges.test.ts
```

To run the same suite on disposable Daytona sandboxes, install the standalone
Daytona plugin's dependencies and set `DAYTONA_API_KEY` in the test process:

```sh
PAPERCLIP_FILE_DELIVERY_DAYTONA=1 pnpm exec vitest run server/src/__tests__/file-delivery-bridges.test.ts
```

The live fixture deletes each sandbox before checking that its attachments
remain downloadable from Paperclip. It does not run unless explicitly enabled.

<a name="source-doc-agent-artifacts--text-attachment-previews"></a>

#### Text attachment previews

In the task chat layout, select a text attachment in Artifacts, a work-product
card, or a chat attachment chip to open a named right-side tab. Reopening the
same attachment focuses its existing tab. Tabs can be switched and closed.
On mobile, the same viewer opens in the task details drawer.

Markdown work products keep their expandable review document, annotations,
revision indicator, and document links. **Open in tab** is a separate action.
Work-product cards keep **Download** as a direct original-file download.
Text file cards provide **Open in tab** beside their existing actions. CSV cards
keep this action before and after loading their data preview.

Markdown attachments offer **Rendered** and **Raw** views. Other supported text
files display literal text. Image references and diagram source remain inert;
opening a preview does not load attachment-selected media URLs. The viewer
provides a download action. Preview reads
are limited to 512 KiB; oversized, unsupported, or unavailable files show an
explicit fallback instead of attempting an unbounded render. A failed read can
be retried. Workspace files continue to use the existing workspace file viewer.

Storybook: **Tasks / Text file tabs** covers opening from Artifacts, Markdown,
plain text, empty files, oversized files, missing attachments, and a narrow panel.

---

<a name="source-doc-agent-identity"></a>

## Agent cryptographic identity

来源 `doc/AGENT-IDENTITY.md`

<a name="source-doc-agent-identity--agent-cryptographic-identity"></a>

### Agent cryptographic identity

Each agent has one persistent Ed25519 keypair. New agents receive it in the
agent-creation transaction. Existing agents receive it when Paperclip prepares
their next managed run. Migration, startup, public API reads, and opening the
agent page do not provision existing agents. There is no backfill command.

<a name="source-doc-agent-identity--storage"></a>

#### Storage

`agent_identity_keys` lives in the agent's home instance database, including a
hosted stack's database. Its agent primary key and composite company/agent
foreign key enforce one identity and company-consistent ownership. Deleting an
agent cascades to its identity. Creation locks the agent row inside a transaction,
so simultaneous first runs use the same stored pair.

Public keys use SPKI PEM and private keys use PKCS#8 PEM. `keyId` is `sha256:`
followed by the base64url SHA-256 digest of the public key's SPKI DER bytes.
Private material is encrypted using the existing `local_encrypted` provider and
stored separately from company secrets. The wrapping key is the stack's
`PAPERCLIP_SECRETS_MASTER_KEY` or the local instance's secrets master-key file.
The file is published atomically with mode `0600` on first use. No per-agent
Cloud secret or Cloud registry record is needed.

Decryption and public/private key validation happen before launch. A wrong
master key, corrupt ciphertext, or mismatched public key fails the run; none
causes automatic key replacement. Renames, model changes, pauses, resumes, and
restarts preserve the keypair.

<a name="source-doc-agent-identity--managed-runs"></a>

#### Managed runs

Paperclip supplies these server-owned environment variables:

```text
PAPERCLIP_AGENT_KEY_ID
PAPERCLIP_AGENT_PUBLIC_KEY
PAPERCLIP_AGENT_PRIVATE_KEY
```

The two key values are multiline PEM strings. Runtime-only adapter context and
native runner environment fields deliver them to managed processes. Configured
or inherited environment values cannot replace the assigned identity. Session
compatibility includes the public key ID, so an older warm process is replaced
before its next turn. Private values are excluded from invocation metadata and
execution configuration; output and failure diagnostics redact known private
material. The run-log redactor handles split stdout/stderr chunks independently.
Native output deltas also buffer potential key fragments before persistence.
Raw provider trace contents are suppressed for identity-enabled runs; trace
routing, timing, and interpretation metadata remain available.

Managed remote providers, including Cursor Cloud, receive the same private key
as managed local processes. Selecting a runtime therefore trusts its host with
the agent's persistent identity: the agent and its host can retain the key and
sign outside Paperclip. Encryption at rest protects database storage, not an
executing runtime. Move an agent only between runtime hosts trusted with that
identity.

Independently hosted HTTP and gateway agents, including Runner's API-hosted Claude Managed and AWS AgentCore providers, do not receive private keys in v1.
Their new agent records still get stored identities; their existing records stay
unprovisioned until a supported managed run.

An agent can sign using an ordinary cryptographic library, for example Node.js:

```js
import { sign } from "node:crypto";
const signature = sign(null, challengeBytes, process.env.PAPERCLIP_AGENT_PRIVATE_KEY);
```

This identity does not change Paperclip bearer-token authentication. There is no
signing API, private-key download endpoint, Git integration, rotation UI, or
external-key import. Agents possess their private keys. External consumers must
define their own authorization, expiry, and revocation rules.

<a name="source-doc-agent-identity--public-identity"></a>

#### Public identity

`GET /api/agents/:id/identity` applies the existing agent-read access checks. It
returns `null` before provisioning, otherwise:

```ts
{ algorithm: "Ed25519", keyId: string, publicKeyPem: string, createdAt: string }
```

The agent's Identity section shows a shortened fingerprint and copies the full
public PEM. Before provisioning it shows “Not created yet” and explains that
creation happens on the next managed run.

<a name="source-doc-agent-identity--copies-and-recovery"></a>

#### Copies and recovery

Company/template imports and duplication use normal agent creation and get new
identities. Minimal and full development seeds omit identity **rows**, while
retaining the schema, even with live-work preservation. Those copied agents get
fresh identities on their next managed runs.

Ordinary disaster-recovery backups include encrypted identities. Recovery needs
both the database and the matching wrapping key; back up the key separately.
Do not use a disaster-recovery backup as a development clone when agents should
have distinct identities.

Native failure records and reports redact the assigned key before truncating diagnostics. Streaming output buffers settle at item or turn completion: short structural prefixes (such as a trailing dash) are preserved, longer interrupted key fragments become redaction markers, and pending buffers are cleared. Terminal events carry these settled `outputTails`; transcript projection displays them as deltas without changing the source event receipt.

Legacy Codex shell delivery includes explicitly configured task variables, including
resolved secret references such as `SLACK_BOT_TOKEN`. Both ACP and CLI execution
use the same name-only allowlist, including runs without an agent identity.
Codex login keys (`OPENAI_API_KEY`, `CODEX_API_KEY`), managed provider keys,
observability credentials, and private runtime transport credentials remain
outside that service-secret opt-in. Unassigned host secrets are not added.
The three identity variables and the short-lived, scoped `PAPERCLIP_API_KEY`
retain their runtime delivery. Secret values remain in the child environment;
the shell policy contains only variable names. Removing a configured variable
removes its shell access at the next launch.

Assigning a service credential through the adapter's environment grants the
run's shell commands access to that credential. It is not a brokered credential
that is hidden from the agent: a model-directed command can read it. Assign only
credentials the run is authorized to use, with the service permissions it needs.
The shell allowlist protects unassigned host and provider credentials; it does
not isolate an assigned service credential from the run's own commands.

Cloud customer-success inspection can consume this existing identity together
with strict active-run authority. See [inspection support](UPSTREAM-REFERENCE.md#source-doc-customer-success-inspection).
No additional agent keypair or private-key distribution is introduced.

---

<a name="source-doc-agentcompanies-spec-inventory"></a>

## Agent Companies Spec Inventory

来源 `doc/AGENTCOMPANIES_SPEC_INVENTORY.md`

<a name="source-doc-agentcompanies-spec-inventory--agent-companies-spec-inventory"></a>

### Agent Companies Spec Inventory

This document indexes every part of the Paperclip codebase that touches the [Agent Companies Specification](docs/companies/companies-spec.md) (`agentcompanies/v1-draft`).

Use it when you need to:

1. **Update the spec** — know which implementation code must change in lockstep.
2. **Change code that involves the spec** — find all related files quickly.
3. **Keep things aligned** — audit whether implementation matches the spec.

---

<a name="source-doc-agentcompanies-spec-inventory--1-specification--design-documents"></a>

#### 1. Specification & Design Documents

| File | Role |
|---|---|
| `docs/companies/companies-spec.md` | **Normative spec** — defines the markdown-first package format (COMPANY.md, TEAM.md, AGENTS.md, PROJECT.md, TASK.md, SKILL.md), reserved files, frontmatter schemas, and vendor extension conventions (`.paperclip.yaml`). |
| `doc/plans/2026-03-13-company-import-export-v2.md` | Implementation plan for the markdown-first package model cutover — phases, API changes, UI plan, and rollout strategy. |
| `docs/specs/cliphub-plan.md` | Earlier blueprint bundle plan; partially superseded by the markdown-first spec (noted in the v2 plan). |
| `doc/plans/2026-02-16-module-system.md` | Module system plan; JSON-only company template sections superseded by the markdown-first model. |
| `doc/plans/2026-03-14-skills-ui-product-plan.md` | Skills UI plan; references portable skill files and `.paperclip.yaml`. |
| `doc/plans/2026-03-14-adapter-skill-sync-rollout.md` | Adapter skill sync rollout; companion to the v2 import/export plan. |

<a name="source-doc-agentcompanies-spec-inventory--2-shared-types--validators"></a>

#### 2. Shared Types & Validators

These define the contract between server, CLI, and UI.

| File | What it defines |
|---|---|
| `packages/shared/src/types/company-portability.ts` | TypeScript interfaces: `CompanyPortabilityManifest`, `CompanyPortabilityFileEntry`, `CompanyPortabilityEnvInput`, export/import/preview request and result types, manifest entry types for agents, skills, projects, issues, recurring routines, companies. |
| `packages/shared/src/validators/company-portability.ts` | Zod schemas for all portability request/response shapes — used by both server routes and CLI. |
| `packages/shared/src/types/index.ts` | Re-exports portability types. |
| `packages/shared/src/validators/index.ts` | Re-exports portability validators. |

<a name="source-doc-agentcompanies-spec-inventory--3-server--services"></a>

#### 3. Server — Services

| File | Responsibility |
|---|---|
| `server/src/services/company-portability.ts` | **Core portability service.** Export (manifest generation, markdown file emission, `.paperclip.yaml` sidecars), import (graph resolution, collision handling, entity creation), preview (planned-action summary). Handles skill key derivation, recurring task <-> routine mapping, legacy recurrence migration, and package README generation. References `agentcompanies/v1` version string. |
| `server/src/services/routines.ts` | Paperclip routine runtime service. Portability now exports routines as recurring `TASK.md` entries and imports recurring tasks back through this service. |
| `server/src/services/company-export-readme.ts` | Generates `README.md` and Mermaid org-chart for exported company packages. |
| `server/src/services/index.ts` | Re-exports `companyPortabilityService`. |

<a name="source-doc-agentcompanies-spec-inventory--4-server--routes"></a>

#### 4. Server — Routes

| File | Endpoints |
|---|---|
| `server/src/routes/companies.ts` | `POST /api/companies/:companyId/export` — legacy export bundle<br>`POST /api/companies/:companyId/exports/preview` — export preview<br>`POST /api/companies/:companyId/exports` — export package<br>`POST /api/companies/import/preview` — import preview<br>`POST /api/companies/import` — perform import |

Route registration lives in `server/src/app.ts` via `companyRoutes(db, storage)`.

<a name="source-doc-agentcompanies-spec-inventory--5-server--tests"></a>

#### 5. Server — Tests

| File | Coverage |
|---|---|
| `server/src/__tests__/company-portability.test.ts` | Unit tests for the portability service (export, import, preview, manifest shape, `agentcompanies/v1` version). |
| `server/src/__tests__/company-portability-routes.test.ts` | Integration tests for the portability HTTP endpoints. |

<a name="source-doc-agentcompanies-spec-inventory--6-cli"></a>

#### 6. CLI

| File | Commands |
|---|---|
| `cli/src/commands/client/company.ts` | `company export` — exports a company package to disk (flags: `--out`, `--include`, `--projects`, `--issues`, `--projectIssues`).<br>`company import <fromPathOrUrl>` — imports a company package from a file or folder (flags: positional source path/URL or GitHub shorthand, `--include`, `--target`, `--companyId`, `--newCompanyName`, `--agents`, `--collision`, `--ref`, `--dryRun`).<br>Reads/writes portable file entries and handles `.paperclip.yaml` filtering. |

<a name="source-doc-agentcompanies-spec-inventory--7-ui--pages"></a>

#### 7. UI — Pages

| File | Role |
|---|---|
| `ui/src/pages/CompanyExport.tsx` | Export UI: preview, manifest display, file tree visualization, ZIP archive creation and download. Filters `.paperclip.yaml` based on selection. Shows manifest and README in editor. |
| `ui/src/pages/CompanyImport.tsx` | Import UI: source input (upload/folder/GitHub URL/generic URL), ZIP reading, preview pane with dependency tree, entity selection checkboxes, trust/licensing warnings, secrets requirements, collision strategy, adapter config. |

<a name="source-doc-agentcompanies-spec-inventory--8-ui--components"></a>

#### 8. UI — Components

| File | Role |
|---|---|
| `ui/src/components/PackageFileTree.tsx` | Reusable file tree component for both import and export. Builds tree from `CompanyPortabilityFileEntry` items, parses frontmatter, shows action indicators (create/update/skip), and maps frontmatter field labels. |

<a name="source-doc-agentcompanies-spec-inventory--9-ui--libraries"></a>

#### 9. UI — Libraries

| File | Role |
|---|---|
| `ui/src/lib/portable-files.ts` | Helpers for portable file entries: `getPortableFileText`, `getPortableFileDataUrl`, `getPortableFileContentType`, `isPortableImageFile`. |
| `ui/src/lib/zip.ts` | ZIP archive creation (`createZipArchive`) and reading (`readZipArchive`) — implements ZIP format from scratch for company packages. CRC32, DOS date/time encoding. |
| `ui/src/lib/zip.test.ts` | Tests for ZIP utilities; exercises round-trip with portability file entries and `.paperclip.yaml` content. |

<a name="source-doc-agentcompanies-spec-inventory--10-ui--api-client"></a>

#### 10. UI — API Client

| File | Functions |
|---|---|
| `ui/src/api/companies.ts` | `companiesApi.exportBundle`, `companiesApi.exportPreview`, `companiesApi.exportPackage`, `companiesApi.importPreview`, `companiesApi.importBundle` — typed fetch wrappers for the portability endpoints. |

<a name="source-doc-agentcompanies-spec-inventory--11-skills--agent-instructions"></a>

#### 11. Skills & Agent Instructions

| File | Relevance |
|---|---|
| `skills/paperclip/references/company-skills.md` | Reference doc for company skill library workflow — install, inspect, update, assign. Skill packages are a subset of the agent companies spec. |
| `server/src/services/company-skills.ts` | Company skill management service — handles SKILL.md-based imports and company-level skill library. |
| `server/src/services/agent-instructions.ts` | Agent instructions service — resolves AGENTS.md paths for agent instruction loading. |

<a name="source-doc-agentcompanies-spec-inventory--12-quick-cross-reference-by-spec-concept"></a>

#### 12. Quick Cross-Reference by Spec Concept

| Spec concept | Primary implementation files |
|---|---|
| `COMPANY.md` frontmatter & body | `company-portability.ts` (export emitter + import parser) |
| `AGENTS.md` frontmatter & body | `company-portability.ts`, `agent-instructions.ts` |
| `PROJECT.md` frontmatter & body | `company-portability.ts` |
| `TASK.md` frontmatter & body | `company-portability.ts` |
| `SKILL.md` packages | `company-portability.ts`, `company-skills.ts` |
| `.paperclip.yaml` vendor sidecar | `company-portability.ts`, `routines.ts`, `CompanyExport.tsx`, `company.ts` (CLI) |
| `manifest.json` | `company-portability.ts` (generation), shared types (schema) |
| ZIP package format | `zip.ts` (UI), `company.ts` (CLI file I/O) |
| Collision resolution | `company-portability.ts` (server), `CompanyImport.tsx` (UI) |
| Env/secrets declarations | shared types (`CompanyPortabilityEnvInput`), `CompanyImport.tsx` (UI) |
| README + org chart | `company-export-readme.ts` |

---

<a name="source-doc-runner-integration-playbook"></a>

## Adding a harness to Paperclip Runner

来源 `doc/RUNNER-INTEGRATION-PLAYBOOK.md`

<a name="source-doc-runner-integration-playbook--adding-a-harness-to-paperclip-runner"></a>

### Adding a harness to Paperclip Runner

Last reviewed: 2026-10-19. Source baseline: `c6a0cf4bce42449f617fb1cfbe25b8500d8a9fb9`.

This playbook adds a new harness/provider to **native Paperclip Runner**, the new
Runner execution system. It takes that integration from requirements and protocol
research to installation, real product acceptance, and a bounded release. It
distills the Pi, Cursor, and GitHub Copilot integrations, including failed attempts and
later corrections. It is a procedure for future work, not a certification of
today's binaries or a requirement to repeat every historical test.

All reusable principles and acceptance criteria are written here and in the
templates. No private Codex session, Paperclip task, historical evidence archive,
or separate private repository is a prerequisite. Links point to code and docs
in this checkout or public provider documentation. The matching skill is
[create-runner-adapter](../.agents/skills/create-runner-adapter/SKILL.md).

Legacy direct-adapter authoring, agent conversion, and migration are outside
this playbook. Existing legacy behavior remains a regression boundary.

Start with one useful vertical slice: an operator configures the harness, assigns
a task, sees real work, receives an independently checked result, and can stop
the work. Extend that slice to the capabilities and environments promised for
the release. Keep a finite acceptance contract and a capability inventory side
by side: the inventory describes everything discovered; the contract says what
must work before this release can ship.

Use the [copyable working templates](AGENTS-AND-RUNS-2.md#source-doc-runner-integration-templates) for the
contract, capability inventory, acceptance ledger, and failure record.

<a name="source-doc-runner-integration-playbook--contents"></a>

#### Contents

1. [Establish the native Runner boundary](#source-doc-runner-integration-playbook--1-establish-the-native-runner-boundary)
2. [Define the release before implementing it](#source-doc-runner-integration-playbook--2-define-the-release-before-implementing-it)
3. [Understand the existing execution path](#source-doc-runner-integration-playbook--3-understand-the-existing-execution-path)
4. [Investigate the real harness](#source-doc-runner-integration-playbook--4-investigate-the-real-harness)
5. [Build the smallest complete slice](#source-doc-runner-integration-playbook--5-build-the-smallest-complete-slice)
6. [Implement admission and configuration](#source-doc-runner-integration-playbook--6-implement-admission-and-configuration)
7. [Deliver instructions, tools, and credentials](#source-doc-runner-integration-playbook--7-deliver-instructions-tools-and-credentials)
8. [Preserve events and rich capabilities](#source-doc-runner-integration-playbook--8-preserve-events-and-rich-capabilities)
9. [Make human interactions durable](#source-doc-runner-integration-playbook--9-make-human-interactions-durable)
10. [Own continuity, cancellation, and settlement](#source-doc-runner-integration-playbook--10-own-continuity-cancellation-and-settlement)
11. [Ship an installable runtime](#source-doc-runner-integration-playbook--11-ship-an-installable-runtime)
12. [Test with an evidence ladder](#source-doc-runner-integration-playbook--12-test-with-an-evidence-ladder)
13. [Run the product acceptance matrix](#source-doc-runner-integration-playbook--13-run-the-product-acceptance-matrix)
14. [Diagnose failures before another paid attempt](#source-doc-runner-integration-playbook--14-diagnose-failures-before-another-paid-attempt)
15. [Keep qualification finite and reproducible](#source-doc-runner-integration-playbook--15-keep-qualification-finite-and-reproducible)
16. [Review, release, and operate](#source-doc-runner-integration-playbook--16-review-release-and-operate)
17. [Lessons and remaining limits](#source-doc-runner-integration-playbook--17-lessons-and-remaining-limits)

<a name="source-doc-runner-integration-playbook--1-establish-the-native-runner-boundary"></a>

#### 1. Establish the native Runner boundary

The object being added is a **harness/provider integration within native Runner**.
“Adapter” in this document means its translation and launch layer. The Runner
daemon, provider protocol, and execution environment have separate responsibilities.
Trace those responsibilities before copying an existing provider.

| Integration responsibility | Owning boundary | Starting point |
| --- | --- | --- |
| Provider lifecycle and native session behavior | Harness driver and provider-owned translation | [Runner package](../packages/paperclip-runner/README.md) and the source map in section 3 |
| ACP-based transport, when suitable | Existing ACPX driver plus provider-owned launch and extensions | [ACPX implementation](../packages/paperclip-runner/src/drivers/acpx/) |
| Admission and product configuration | Shared contracts, server admission, and native Runner UI | Section 6 and the source map in section 3 |
| Running this provider on an existing hosting target | Runtime distribution, execution-environment lifecycle, and networking | [RunnerExecutionDriver architecture](../packages/paperclip-runner/README.md#execution-environment-lifecycle) and section 11 |

Choose the richest stable interface that can meet the release contract. A native
session API can be better than ACP when it exposes controls ACP cannot carry.
ACP can be better than parsing an interactive CLI's text. Existing ACPX support
is a strong reuse opportunity, not a reason to ignore a material native feature.
Document the choice and the capabilities it loses. If a CLI is the only viable
interface, implement its launch, observation, and cancellation contract behind
the native Runner driver boundary. A direct-adapter implementation does not
satisfy this integration's contract. Adding a hosting platform or external bot
system is a separate scope decision, not an implicit part of adding a provider.

Adding native Runner support does not authorize migrating existing direct
adapters. Preserve persisted runtime choices, history, and the legacy invocation
path. Test that a legacy run still starts no runner process or PRP connection.
Read the current selection code before describing defaults: historical ADRs
describe rollout phases and can lag current product configuration.

Before editing, follow `AGENTS.md`, the scoped rules, and any nested instructions.
Read the goal/product/spec/development/database documents, then the runner README,
[architecture](architecture/paperclip-runner.md),
[compatibility](architecture/paperclip-runner-compatibility.md). The test procedure
and acceptance criteria are in sections 12–15 below. Use
[runtime-dependency-boundaries](../rules/runtime-dependency-boundaries.mdc) when
adding filesystem, process, database, or network work to shared paths.

<a name="source-doc-runner-integration-playbook--2-define-the-release-before-implementing-it"></a>

#### 2. Define the release before implementing it

Create a dated plan under `doc/plans/` when a repository plan is needed. If the
task lives in Paperclip and requests a plan, use its issue plan document. Keep
one current acceptance ledger; append historical results without allowing them
to masquerade as the current decision.

Record these decisions explicitly:

| Decision | Required answer |
| --- | --- |
| User outcome | What ordinary work should this harness complete? What result does the user receive? |
| Native Runner route | Which harness driver and native protocol/wrapper own this provider? Which existing execution environments will run it? |
| Release target | Reviewable PR, merged experimental support, staging canary, or deployed production? Which actions are already authorized? |
| Environments | Local, SSH, Daytona, or another target; identify the first acceptance environment. |
| Platforms | Actual supported OS/architecture combinations, and whether proof means build, startup, emulation, or native live execution. |
| Authentication | Explicit API key, subscription token, or managed connection; setup and entitlement requirements. |
| Models and modes | Caller-selected configuration; a separately recorded model/mode for repeatable acceptance. |
| Required richness | Questions, approvals, plans, steering, queueing, artifacts, children, memory, recovery, or other promised behavior. |
| Known exclusions | Unsupported or deferred capabilities, their visible product treatment, and why the release remains useful. |
| Accounting | Required measurements, known unknowns, and what budget enforcement can actually guarantee. |
| Spending | Total campaign budget, provider/account caps, infrastructure/review costs, retry authority, and stop conditions. |
| Installation | Normal public package/setup path and remote image path; no development-only override as the final setup. |
| Proof | Exact test cells and independent observations establishing every required outcome. |
| Ownership | Integration owner; owners of shared contracts, provider code, packaging, tests, and release. |

Infer routine choices from the request and existing product contracts. Ask only
about a consequential unresolved choice. Do not make the user repeatedly approve
already-authorized testing or routine corrections. Conversely, changing an
explicitly frozen model, exceeding a cap, overriding a repository gate, or
deploying beyond the agreed target requires the relevant authority.

Use three categories for capabilities: **required for this release**, **supported
but outside this campaign**, and **deferred/unsupported**. Missing required work
cannot be relabeled to finish. A user-approved scope change is legitimate: record
its date, new contract, and exclusions without rewriting old failures.

Derive the matrix from the new release's promises. A large protocol catalog and
an all-platform inventory can obscure an unfinished ordinary task journey.
Require each acceptance cell to name the user promise it proves; keep discovery
gaps visible without silently making every optional gap a release blocker.

<a name="source-doc-runner-integration-playbook--3-understand-the-existing-execution-path"></a>

#### 3. Understand the existing execution path

Trace one already-working provider from configuration to final task state before
writing new code. Record the file and owner at each boundary.

```text
Operator / API
    -> saved agent configuration + company/workspace authority
    -> server admission and persisted native run selection
    -> execution environment prepares verified assets and scoped credentials
    -> runnerd + authenticated PRP transport
    -> harness driver / ACPX sidecar / provider adapter
    -> real provider session and tools
    -> normalized events, runtime requests, semantic receipts
    -> durable controller projection, result acceptance and finalization
    -> task state, interactions, artifact access and user-visible response
```

For ACPX, inspect both the TypeScript path and the production Rust/sidecar path.
A field that works in a direct TypeScript probe may be rejected or dropped by
the Rust decoder or actual packaged sidecar.

| Responsibility | Current source anchors |
| --- | --- |
| Public harness interfaces, capabilities, requests | [harness-driver.ts](../packages/paperclip-runner/src/contracts/harness-driver.ts), [native execution contracts](../packages/paperclip-runner/src/contracts/native-execution.ts) |
| Canonical provider event inventory | [provider-events.ts](../packages/paperclip-runner/src/provider-events.ts), [protocol schemas](../packages/paperclip-runner/protocol/) |
| ACPX capability and driver declarations | [driver-profile.ts](../packages/paperclip-runner/src/drivers/acpx/driver-profile.ts), [capability-profiles.ts](../packages/paperclip-runner/src/drivers/acpx/capability-profiles.ts) |
| Provider-specific requests and activity | [profile-extensions.ts](../packages/paperclip-runner/src/drivers/acpx/profile-extensions.ts), [profile-activity.ts](../packages/paperclip-runner/src/drivers/acpx/profile-activity.ts) |
| Actual ACPX manager and provider interaction | [acpx-runtime-adapter.ts](../packages/paperclip-runner/src/drivers/acpx/acpx-runtime-adapter.ts), [codex-acpx-driver.ts](../packages/paperclip-runner/src/drivers/acpx/codex-acpx-driver.ts) |
| Model/mode and session identity | [model-verification.ts](../packages/paperclip-runner/src/drivers/acpx/model-verification.ts), [provider-mode.ts](../packages/paperclip-runner/src/drivers/acpx/provider-mode.ts), [recovery-identity.ts](../packages/paperclip-runner/src/drivers/acpx/recovery-identity.ts) |
| TypeScript/Rust sidecar boundary | [sidecar schema](../packages/paperclip-runner/protocol/provider-schemas/acpx-sidecar.schema.json), [sidecar-protocol.ts](../packages/paperclip-runner/src/drivers/acpx/sidecar-protocol.ts), [sidecar CLI](../packages/paperclip-runner/src/cli/), [Rust core](../packages/paperclip-runner/runner/crates/runner-core/src/) |
| Release identity | [acpx-profiles.json](../packages/paperclip-runner/acpx-profiles.json), [profile generator](../packages/paperclip-runner/scripts/generate-acpx-profiles.mjs), [qualified-profiles.ts](../packages/paperclip-runner/src/drivers/acpx/qualified-profiles.ts) |
| Server admission, permissions, finalization, recovery | [native-runtime services](../server/src/services/native-runtime/), including `acpx-qualification.ts`, `native-interaction-bridge.ts`, `native-run-finalizer.ts`, and `native-plan-wait-receipts.ts` |
| Product selection and setup | [shared agent runner](../packages/shared/src/agent-runner.ts), [Runner UI adapter](../ui/src/adapters/paperclip-runner/), [runtime CLI](../cli/src/commands/runtime.ts) |
| Packaging and image contents | [runner scripts](../packages/paperclip-runner/scripts/), [remote pack admission](../server/src/services/native-runtime/remote-provider-pack.ts), [Daytona image identity](../tests/runner-e2e/daytona-image-content.ts) |
| Product acceptance | [runner-e2e](../tests/runner-e2e/README.md), [fixtures](../tests/runner-e2e/FIXTURES.md), [security](../tests/runner-e2e/SECURITY.md) |

These are discovery anchors, not an exhaustive edit checklist. Search from the
actual field or capability to find its callers, serializers, snapshots, tests,
UI, and packaging. Some historical filenames still say `codex` while carrying
shared ACPX behavior. Do not infer ownership solely from a filename.

Keep business authority in Paperclip: company access, task ownership, approval
policy, budget stops, semantic action acceptance, and final task state. Keep
provider protocol translation, native mode names, CLI flags, credentials, and
version-specific quirks in provider code. The runner owns process supervision,
bounded transport, replay, and normalized events. The UI presents durable facts.

Do not add native method names or vendor-specific mode enums throughout shared
Rust/controller logic. Translate a native plan callback into a generic,
identity-bound runtime request; let generic finalization consume its proof. A
generic field name alone is insufficient if shared code still switches on one
provider's semantics.

<a name="source-doc-runner-integration-playbook--4-investigate-the-real-harness"></a>

#### 4. Investigate the real harness

<a name="source-doc-runner-integration-playbook--41-establish-a-versioned-research-dossier"></a>

##### 4.1 Establish a versioned research dossier

Gather official documentation, source or shipped implementation, protocol
schemas, release notes, actual `--help`/version output, and wire observations.
Record exact versions and the date. Label each statement as documented,
source-observed, credential-free observed, authenticated observed, or unverified.

For ACP, start from the [protocol overview](https://agentclientprotocol.com/protocol/v1/overview),
then the provider implementation. Cursor's official entry point is
[`agent acp` over stdio JSON-RPC](https://cursor.com/docs/cli/acp).
The [Pi ACP wrapper repository](https://github.com/svkozak/pi-acp) is a distinct
layer from Pi itself. These references identify where to investigate; current
web documentation does not qualify a pinned historical executable.

A schema accepting a method is not proof the harness implements it. A documented
method is not proof the account/model/mode exposes it. Successful initialization
is not proof instructions or credentials reach a billable turn.

<a name="source-doc-runner-integration-playbook--42-inventory-each-capability-across-the-whole-chain"></a>

##### 4.2 Inventory each capability across the whole chain

For every row, record **native harness → transport/wrapper → runner normalization
→ controller persistence → UI/action surface → evidence**. Use Codex app-server's
richness as a comparison checklist, not as permission to invent native features.

Cover:

- Initialization, version negotiation, authentication, entitlement, and model discovery.
- Exact model selection and acknowledgment; native mode and reasoning settings.
- Instructions, assigned skills, MCP/tool discovery, and refreshed configuration.
- Assistant text, reasoning visibility policy, message boundaries, and terminal output.
- Tool start/input deltas/results/errors, commands, validation receipts, and background work.
- Native questions, semantic questions, permission requests, and plan decisions.
- Streaming plans/todos, revisions, cancellation, and accepted-plan behavior.
- Steering during an active turn, queued follow-ups, interruption, and replacement.
- New/load/resume/history/fork, compaction, replay, and state restoration.
- Child/subagent identity, parent relationships, child activity and supported interactions.
- File edits, diffs, images, attachments, artifacts, and inbound media.
- Usage, cached tokens, retries, subagent usage, cost provenance, and subscription limits.
- Idle behavior, autonomous retry/cache warming, shutdown, EOF, and process cleanup.
- Config/command discovery and useful native events that Paperclip does not yet display.

For every partial or dropped field, name the field, loss boundary, impact,
reason, and next action. “ACP does not support it” is too broad if the wrapper
dropped an available native event. Equally, defensive parsing code is not a
supported user feature until an actual native request has been observed and
resolved through the product.

<a name="source-doc-runner-integration-playbook--43-probe-the-consequential-assumptions-first"></a>

##### 4.3 Probe the consequential assumptions first

Use short, controlled probes with explicit cleanup. Before buying a campaign,
prove initialization, exact model acknowledgment, instruction delivery, semantic
tool discovery, one real tool result, permission denial, cancellation, and clean
settlement. Exercise the installed dependency whenever the assumption belongs
to that dependency.

Historical examples explain why:

- Cursor's pinned ACP path ignored the assumed system-prompt field. Transport
  success did not prove governance instructions reached the model.
- Native Cursor question documentation did not establish that the selected
  account/model/mode would emit the callback. Semantic questions remained a
  separate, supported path.
- Pi 1.0 changed RPC delta shapes. A wrapper written for the earlier runtime
  initialized successfully but failed on actual streamed output.
- Cursor did not reliably retire on stdin EOF. Cleanup needed an explicit,
  ownership-checked termination path.

These examples are failure patterns, not a claim about the current vendor
release. The reproducible checks are: inspect the actual create/load inputs;
observe and answer a real native callback; stream a real tool/text response
through the installed wrapper; and close stdin while watching the owned process
tree. Record the exact version and outcome for the new integration.

<a name="source-doc-runner-integration-playbook--5-build-the-smallest-complete-slice"></a>

#### 5. Build the smallest complete slice

Implement in this order unless a demonstrated dependency requires another:

1. Record the runtime version, transport choice, initial capability matrix,
   release target, first environment, and acceptance model.
2. Start the real provider through a minimal owned harness. Establish exact
   model/instruction admission and a clean stop with no product UI yet.
3. Complete one semantic tool round trip through the real wrapper/sidecar.
4. Run an actual task through Paperclip: context → file change → validation →
   artifact → accepted completion → durable Done → cleanup.
5. Add the blocking human interactions and lifecycle controls promised for
   the first environment. Exercise their failures, not only successful replies.
6. Prove normal installed-package use, then the selected remote environment.
7. Freeze a candidate and complete the remaining release-specific matrix.

Plan packaging early enough that the slice cannot depend on a developer's
checkout. Do not spend days building every platform before the first actual
task works. Do not defer permission enforcement until after the provider has
been allowed to perform uncontrolled work.

If parallel workers are authorized, give each a bounded file/responsibility
boundary and one shared integration owner. Provider research and isolated
translation can proceed independently. Serialize changes to shared schemas,
profiles, lockfiles, generated files, pack manifests, and image inputs. Share a
known prerequisite commit and integrate a concrete snapshot. Do not build an
unbounded chain of fix branches whose combined passing state exists only in
someone's worktree.

<a name="source-doc-runner-integration-playbook--6-implement-admission-and-configuration"></a>

#### 6. Implement admission and configuration

<a name="source-doc-runner-integration-playbook--61-separate-executable-identity-from-model-choice"></a>

##### 6.1 Separate executable identity from model choice

Pin the implementation you intend to ship: runtime package/version, wrapper,
patches, native distribution closure, and protocol contract. Keep those facts
independent from the model used in acceptance tests.

For ACPX, `acpx-profiles.json` owns release declarations. Generate the language
representations instead of maintaining handwritten TypeScript/Rust tuples:

```sh
pnpm --filter @paperclipai/paperclip-runner generate:acpx-profiles
pnpm --filter @paperclipai/paperclip-runner check:acpx-profiles
```

The existing native Runner serialized field `qualificationModel` contains the selected
model in resolved snapshots. Its name is not authority to create a model
allowlist. Preserve persisted compatibility deliberately when changing schemas.

An explicit caller-selected compatible model must travel unchanged through UI,
server, Rust, sidecar, ACPX, and provider. Discovery catalogs are suggestions.
An incomplete catalog must not block an otherwise valid model before the
provider can accept it. Provider rejection or a mismatched effective model must
fail visibly; never substitute a convenient qualification model.

Test at least these cases through the real bundled ACPX manager:

| Input/state | Expected behavior |
| --- | --- |
| Model listed in discovery | Exact selected ID acknowledged before prompt. |
| Valid explicit model absent from discovery | Forward unchanged; provider acknowledgment decides acceptance. |
| Unknown model rejected by provider | Actionable failure, no fallback, no prompt under another model. |
| Provider acknowledges a different model | Reject admission. |
| Loaded session reports a different model | Reapply and verify the selection before use, or reject if unsupported. |
| Automatic reconnect/load | Repeat admission; a prior connection's acknowledgment grants no authority. |

Generic tests should use an explicit neutral model ID. Paid fixtures record real
models. Runtime integrity tests verify actual pins. Keeping these distinct makes
an accidental product model restriction much easier to detect.

<a name="source-doc-runner-integration-playbook--62-carry-settings-through-every-boundary"></a>

##### 6.2 Carry settings through every boundary

For each new setting, trace creation, validation, serialization, launch, provider
acknowledgment, persistence, recovery, environment diagnostics, and UI readback.
Test the actual packaged sidecar decoder. Pi's thinking-level work exposed both
a rejected field and a verification call in the wrong branch after integration.

Modes and reasoning are provider-owned semantics. Shared transport can carry a
bounded opaque mode. The adapter validates supported values and verifies the
native effective value. Changing identity-relevant settings must not silently
reuse an incompatible warm session. A read-only native mode is not an OS sandbox.

Keep pending providers gated consistently across catalog, API validation,
factories, UI, test drive, Rust, and packaging. A configuration UI that offers a
provider rejected by normal startup is an unfinished integration. A test-only
admission override must never become the production installation recipe.

Pass the actual registered profile through every execution-input parser, not only
the runtime registry. Derive version types from one declaration so a new profile
cannot be admitted by one layer and rejected by another. A provider's
`commandDigest` attests only its own upstream release: upstream versions, platform
closure pins and any launcher bytes. Never bind Paperclip source, the shared ACPX
version or patch, absolute paths or the pack layout into it. Every harness gets
the ACPX layer the same way: the profile's `acpxVersion` and the provider pack's
`contractDigest`, which also covers the Runner's ACPX patch and Runner source
compatibility. Also check generated catalogs against their authoring source.

<a name="source-doc-runner-integration-playbook--63-qualify-the-ordinary-setup-path-as-its-own-integration"></a>

##### 6.3 Qualify the ordinary setup path as its own integration

A working driver is insufficient if the form silently saves another provider,
the connection link opens a repository-login flow, or a task picker loads another
provider's models. Exercise **connect → select environment/provider/model → save
→ reopen → Test → run → reconnect/revoke** through the ordinary product surfaces.
Include both agent configuration and task-level model selection where supported.

| Setup boundary | Required proof |
| --- | --- |
| Connection purpose | Runtime authentication is distinct from repository/MCP access, even when both use the same vendor catalog entry. Correct method survives navigation and reconnect. |
| Ownership and grants | New personal connections do not acquire company-wide grants accidentally. Shared access follows existing explicit policy; reconnect preserves grants and revocation removes access. |
| Database admission | Inspect CHECK constraints and defaults as well as TypeScript enums. A text column may still reject the new provider. Test a fresh database and upgrade/reapplication through the maintained migration workflow. |
| Metadata probe | Uses the bound account and selected execution environment, sends no model prompt, distinguishes auth/entitlement/model/install failures, and retires its process or sandbox. |
| Environment routing | Remote discovery and Test use the production plugin/worker/lease services. Global managed-sandbox settings cannot silently replace an explicit target, and a controller-local probe cannot qualify a remote installation. |
| API parity | Direct API creation with missing or invalid bindings follows the same authority policy as the UI. Any allowed default-account resolution uses the responsible user's authorized connection, never ambient credentials. |
| Model cache | Cache identity and invalidation include relevant account, grant/reconnect state, environment, and provider. Reconnect fetches fresh choices; it must not silently change a saved explicit model. |
| Permissions | Model discovery enforces connection access without unnecessarily requiring unrelated agent-configuration privileges from an otherwise authorized task user. |

These checks establish correct routing and authority. They do not turn a discovery
list into a model allowlist: explicit compatible models still follow section 6.1.

For Kimi Code, when `PAPERCLIP_RUNNER_REMOTE_PROVIDER_PACK_PATH` selects a
controller pack, remote Test prepares and verifies that current pack through the
normal installer before its 35-second metadata/catalog budget starts.
Installation adds to total Test time. Without a selected pack, remote targets
retain manual setup and preinstalled-runtime verification. Neither path sends a
model prompt.

<a name="source-doc-runner-integration-playbook--7-deliver-instructions-tools-and-credentials"></a>

#### 7. Deliver instructions, tools, and credentials

<a name="source-doc-runner-integration-playbook--71-prove-instruction-delivery-at-the-native-boundary"></a>

##### 7.1 Prove instruction delivery at the native boundary

Trace composed governance instructions, custom entry instructions, agent-home
references, and skills into the native request/session context. Confirm precedence,
byte limits, empty-content semantics, and both create/load behavior.

Prefer an authenticated or otherwise verifiable native acknowledgment. If an
owned patch adds one, bind the exact content digest and length to the originating
request, session, and connection. Reject missing/mismatched acknowledgments
before prompt bytes are sent. A passive log observer cannot authorize execution.
Then run a live behavior test; an exact byte receipt proves delivery, not that
the model followed the instructions.

Avoid fixing instruction delivery by repeatedly prepending instructions to user
messages. Respect native instruction layering and keep the user's task distinct.
Place skills/extensions in owned locations, outside the project checkout. Verify
that unassigned ambient extensions, hooks, MCP servers, and user configuration
cannot replace the managed context.

<a name="source-doc-runner-integration-playbook--72-bridge-tools-with-the-correct-authority"></a>

##### 7.2 Bridge tools with the correct authority

Trace assigned MCP tools and Paperclip semantic actions from current company/run
authority through discovery and invocation. The provider receives only the
scoped tool bridge and explicitly granted credentials. Do not give the native
runner a broad control-plane credential to simplify integration.

Distinguish native tools, Paperclip semantic tools, and assigned external tools.
Verify discovery, schema, invocation, result, and accepted control-plane mutation
separately. Inspect the schema actually sent to the model: a validator may accept
a schema that presents required fields poorly to a real model. Preserve runtime
validation when improving the presented schema.

Test revoked/wrong-company access, stale run identity, malformed arguments,
duplicate delivery, and denied mutations. Display events must not mint approvals,
register artifacts, or claim successful semantic completion. A successful MCP
transport response is not automatically an accepted product action.

An empty object can be complete valid input to a zero-argument tool. Distinguish
missing input, an initial streaming placeholder, and terminal `{}` using the
actual native lifecycle; a generic nonempty-object guard can erase valid context
reads. Preserve the originating request and normalized input through result
delivery. Commit a successful semantic receipt only after the receiver accepts
the normalized response. Test rejection, oversized/truncated output, changed
arguments, stale responses, and duplicate delivery independently.

Teach tool use from the catalog actually exposed to the model. A dedicated context
tool is not an HTTP route to discover through a generic API-search tool. In tests,
publish a prerequisite file or instruction before asking the model to read it;
waiting for an action that itself depends on that file creates a fixture deadlock.

<a name="source-doc-runner-integration-playbook--73-make-credential-selection-explicit"></a>

##### 7.3 Make credential selection explicit

Use company secret bindings or the product's selected managed connection.
Isolate provider HOME/XDG/config/cache directories as appropriate; do not borrow
ambient developer login as production proof. Enumerate credential forwarding by
provider and explicit run environment. Redact secrets from logs, prompts,
snapshots, session files, evidence, and public reports.

For custom provider configuration, validate references and reject executable
credential commands unless the product explicitly supports that authority.
Recovery must bind relevant credential/configuration identity without persisting
secret values. Configuration changes apply according to an explicit refresh or
restart contract; test that subsequent turns do not retain stale bindings.

Enumerate all native credential aliases and clear unselected ones before launch.
For example, a vendor's generic CLI token variables can override a dedicated
runtime binding. Test with a conflicting ambient credential and prove the selected
connection remains authoritative. Test redaction after flattening/nesting too:
an innocuous leaf such as `credentials.endpoint` must retain its sensitive-parent
classification through normalization, display projection, and diagnostic output.

Keep authentication failures separate from missing runtime assets, unavailable
models, account entitlement, and policy denial. A provider error rendered as
ordinary assistant text must not become a successful task. Prefer typed errors
from the provider boundary over prose matching.

<a name="source-doc-runner-integration-playbook--8-preserve-events-and-rich-capabilities"></a>

#### 8. Preserve events and rich capabilities

Define normalization against the closed canonical event inventory. Preserve
stable session, turn, message, tool, request, and child identities; validate
native payloads as untrusted data. Bound payload size, queues, diagnostics, and
replay. Unknown metadata is not permission to execute code or mutate state.

<a name="source-doc-runner-integration-playbook--message-and-tool-fidelity"></a>

##### Message and tool fidelity

Test fragmented and interleaved text/tool deltas, final-only messages, empty
chunks, retries, compaction, native errors, aborted turns, and replay after load.
Retain distinctions between progress, reasoning, tool output, and final reply.
Correlate streamed blocks with final native receipts without fabricating deltas
the provider never emitted. Preserve original tool arguments and terminal error
state where the canonical contract supports them.

Decode stdout as a byte stream with a stateful UTF-8 decoder before JSON-line
parsing. Decoding each chunk independently can corrupt a multibyte character
split between reads. Cover the real probe, launcher, and transport readers with
split-character and fragmented-line cases, including incomplete terminal bytes.

Identity tests must include numeric request ID zero, unusual characters, long
IDs, and events arriving before or after the associated callback. Apply one
documented normalization at each boundary. Do not compare native IDs directly
with a later opaque/hash representation. Names, titles, and textual similarity
cannot substitute for event identity.

<a name="source-doc-runner-integration-playbook--plans-children-and-artifacts"></a>

##### Plans, children, and artifacts

Keep a progress checklist separate from a plan requiring approval. Preserve todo
merge/replace semantics and revision identity. Attribute child activity to the
declared child and parent; do not flatten a child answer into the main response.
If raw child details cannot be shown, make the partial projection explicit in
the capability report.

Provider-reported artifact paths are references. Validate containment, regular
file type, symlink behavior, and permitted roots at ingestion time. Registration,
upload, permissions, download, and copy-back are separate steps. A generated-image
notification does not prove a usable image was delivered. Compare downloaded
bytes with an independent expected result.

Inbound media is a separate capability from artifact output. A provider's
advertised image support does not prove Paperclip's text-only turn path forwards
attachments. Do not expose an affordance until the complete conversion path exists.

<a name="source-doc-runner-integration-playbook--usage-and-costs"></a>

##### Usage and costs

Identify whether values are per message, per turn, cumulative, retried, or
inclusive of children/cache. Deduplicate by native receipt identity and verified
semantics, not by whether two numbers happen to match. Keep token observations,
estimated prices, provider billing receipts, and account-level spending bounds
distinct. Unknown values remain unknown; absent usage is not zero cost.

When the provider cannot supply usable accounting, explicitly decide whether that
blocks this release. If it is deferred, the product must not claim an enforceable
per-run dollar budget from partial counters. An authorized account cap can bound
a qualification campaign without proving per-task cost. Decide accounting for
this integration explicitly; another provider's exclusions do not carry over.

<a name="source-doc-runner-integration-playbook--9-make-human-interactions-durable"></a>

#### 9. Make human interactions durable

Implement a complete round trip, not just a card renderer:

```text
native request
  -> validate active connection/session/turn + native request identity
  -> persist canonical pending interaction
  -> render the complete request in the browser
  -> validate human choice and exact displayed revision
  -> persist the decision
  -> deliver the exact native response to the still-authorized request
  -> observe delivery acknowledgment
  -> settle the interaction and continue or cancel work
```

Persist before presentation. A browser response, a queued write, a pipe flush,
native receipt, and resumed model behavior are different observations. Use the
actual transport's delivery contract and test it. Do not mark an answer consumed
merely because a callback resolved locally.

| Interaction | Required details and negative cases |
| --- | --- |
| Native question | Native question/option identity, required fields, selection cardinality, supported text/editor forms, explicit skip/cancel. Reject missing, duplicate, forged, or cross-question selections. |
| Semantic Paperclip question | Durable tool-backed product interaction; prove its continuation independently of native question support. |
| Permission | Only offered and policy-supported decisions; correlate with the exact tool operation. Denial must precede side effects. An “always” choice requires a proven scope. |
| Native plan | Complete plan, correct revision, reject with feedback, revised display, accept/cancel, exact response delivery, and defined post-accept state. Reject oversize plans instead of approving a truncated document. |
| Stale/duplicate answer | Reject wrong task/company/run/revision, late answer after Stop, repeated submission, and provider-loss answer. No second mutation or replacement run. |

Define the distinction between a successful planning run and a completed task.
For Cursor's accepted native plan, the run can succeed while the task remains
open waiting for an explicit next message. Acceptance alone must not switch mode
or silently start implementation. The controller requires correlated native
request, accepted revision, delivered response, and terminal/lifecycle evidence;
“the model said the plan was accepted” is insufficient.

Test browser reconnect and controller restart while input is pending. When the
provider is still alive, preserve the same request and deliver once. When the
provider has died, expire the request unless exact restoration is supported and
proven. Do not replay an old permission into a new session. Retaining an answered
card in history is not proof it was delivered to the native runtime.

Permission targets need canonical path handling: an OS alias such as `/tmp` and
`/private/tmp` can name the same allowed file. Resolve through the existing
containment policy and display the actual target; do not fix a false rejection
with string-prefix authorization. Keep escape, dangling-link, and replaced-root
negative cases. On provider loss, preserve the authoritative expiry event all
the way through the controller to the durable card before terminal handling.
Test questions and permissions separately: a validator that assumes every request
has a permission-shaped `method` field can reject legitimate question expiry.

<a name="source-doc-runner-integration-playbook--10-own-continuity-cancellation-and-settlement"></a>

#### 10. Own continuity, cancellation, and settlement

<a name="source-doc-runner-integration-playbook--101-state-the-continuity-claim-precisely"></a>

##### 10.1 State the continuity claim precisely

Track conversation continuity, provider process continuity, workspace continuity,
and agent-file persistence separately. A supported provider may reload a
conversation in a new process; another may require the original process to
preserve a pending native callback. A warm test must grade the promised property.

Session identity must fence relevant company/agent/task/workspace, selected model,
mode, instructions/skills/tools, executable profile, and environment. Define which
run-scoped references may refresh and which changes force a new session. Do not
copy an old agent-home path into a new run or reject every refreshed path by
accident. Test the actual snapshot handoff and readback after restart.

Recovery reads persisted facts and verifies ownership. A timeout waiting for a
connection does not prove the process is dead. A PID alone does not establish
ownership because it can be reused. Use the platform's established birth identity,
lease, and process-group checks. Keep an interrupted-but-owned process distinct
from an abandoned process or a new provider launch.

<a name="source-doc-runner-integration-playbook--102-keep-the-controls-distinct"></a>

##### 10.2 Keep the controls distinct

| Control | Meaning | Evidence |
| --- | --- | --- |
| Steering | Change input to the active turn without replacing it | Accepted control receipt and observable consumption in that same native turn. |
| Queued follow-up | Work intentionally delivered after the current turn settles | Queue acknowledgment, order, and exactly one later consumption. |
| Interruption/Stop | Cancel active work and retire or safely retain resources according to contract | Actual native cancellation, terminal state, pending-input invalidation, and physical cleanup. |
| New prompt after settlement | A new turn on a retained/reloaded session | New turn identity with the intended conversation continuity. |

Do not emulate steering by sending a concurrent prompt to a provider that cancels
the old prompt. Pi's native acknowledgments and settlement semantics differ from
Cursor's. Advertise unsupported controls honestly.

<a name="source-doc-runner-integration-playbook--103-prove-terminal-behavior-and-cleanup"></a>

##### 10.3 Prove terminal behavior and cleanup

Separate provider prompt completion, native background-work settlement, accepted
Paperclip result, task-state finalization, and resource retirement. Pi historically
required `agent_settled`; a partial tool JSON fragment or final-looking assistant
message cannot substitute for the native terminal boundary.

Test Stop during startup, ordinary work, a pending question/permission, and
finalization where the new integration changes those paths. Keep cancellation
available when a dependency stalls. If synchronous work blocks the event loop,
a timeout promise around it does not make it cancellable.

Verify actual processes/children, leases, temporary roots, bridges, remote
sandboxes, and database/test resources. Cleanup success in a ledger is not proof
cleanup callbacks ran. A missing process after a verified exit differs from an
unreadable live process; fail incomplete ownership evidence instead of assuming
absence. Bound the lifecycle observer and test its own races.

Test process death without first calling the cleanup function. Kill the verified
native child while its wrapper/guardian remains alive: a launcher can otherwise
keep stdout or an exit promise open indefinitely. Separately test guardian loss
without native-child loss. Use bounded termination and escalation for an owned
child that ignores Stop, including during metadata-only probes; cleanup itself
must not hang forever. Expire pending input before publishing terminal failure,
and preserve the original failure if a later metadata read also errors.

For attached commands, deliberately create the overlap being tested: hold an
owned finite child until the matching finish request is observed, then release
it through a bounded test mechanism. Require independent command exit before
accepted task completion, receiver acknowledgment, one final response, and
cleanup. A command that happened to exit before finish began does not exercise
the settlement barrier. Detached work remains unsupported unless explicitly
implemented; session-level notices cannot mint task completion or charges.

<a name="source-doc-runner-integration-playbook--11-ship-an-installable-runtime"></a>

#### 11. Ship an installable runtime

<a name="source-doc-runner-integration-playbook--111-verify-the-complete-execution-closure"></a>

##### 11.1 Verify the complete execution closure

A launcher hash is not enough if it loads mutable JavaScript chunks, native
addons, worker files, Node, a wrapper, or extensions. Record and verify the
complete distribution and its dependencies. Reject changed content, unexpected
links/special files, unsafe paths, ambiguous patch anchors, and stale manifests.

Owned source patches should verify the vendor input first, apply only to the
known version, and verify a separately pinned output. Keep vendor and patched
identities distinct. Disable unauthorized self-update, ambient hooks/extensions,
and background model activity where the managed runtime contract requires it.
Do not loosen production checks to get a qualification image to launch.

Use one authoritative release declaration and generated language bindings. Include
patch scripts and all runtime inputs in image content identity. Test that changing
a relevant input invalidates the derived artifact identity. Rehashing a manifest
must not make a stale provider pack compatible with a newer controller.

<a name="source-doc-runner-integration-playbook--112-prove-ordinary-installation"></a>

##### 11.2 Prove ordinary installation

Exercise the actual public-package lifecycle in a clean consumer as the OS user
who will run Paperclip. Use the published-layout package/tarball path; a local
source loader, private store, borrowed `dist`, or candidate environment override
does not establish normal installation.

Pi and Cursor currently have explicit setup commands:

```sh
paperclipai runtime setup pi
paperclipai runtime setup cursor
```

These are examples, not a generic command that already supports a new provider.
Implement and document the equivalent normal setup if the new runtime needs it.
Verify installation permissions, platform selection, runtime-cache resolution,
packaged-asset precedence, startup diagnostics, upgrades, and missing/tampered
assets. Never silently fall back from an invalid packaged runtime to an ambient
user installation.

Start that proof with a clean frozen-lockfile install. Workspace-installed native
dependencies can conceal missing lock entries. Inspect the final tarball after
all build steps: a later TypeScript compile can overwrite maintained vendored
entry points with source-tree imports. Compare the packaged daemon and provider
manifest with the artifacts used by the tests. Explicit test paths can select
the right daemon while the shipping archive still contains an older one.

Remote packaging has both a worker and a controller side. Verify that the normal
controller package can locate the correct platform companion and provider-pack
manifest using production resolution, without extracting it manually from a
qualification image. Docker copy/include lists must include new declarations,
patches, and the release attestation inputs that `generate:acpx-profiles` reads.
Bind the manifest to the directory
the loader actually consumes; a valid manifest in another directory is not proof.

For remote execution, build on an appropriate host, record an immutable OCI
digest, and verify contents through the production pack reader. Start a fresh
consumer using normal secret bindings and normal provider admission. Test the
actual networking route: loopback, outbound WSS, or authorized sandbox ingress
have different contracts. Consult [Daytona networking](architecture/paperclip-runner-daytona-networking.md).

<a name="source-doc-runner-integration-playbook--113-keep-platform-work-proportional"></a>

##### 11.3 Keep platform work proportional

Build and prove the development platform first, then the agreed deployment target.
Use cloud/native build infrastructure for Linux or other targets when local
emulation is slow, unavailable, or disallowed. A Rosetta startup result is useful
but must be labeled emulated startup, not native Intel live qualification.
Do not introduce physical-machine certification or additional architectures
without connecting them to an actual release promise.

Measure build, image, startup, and single-cell latency. When a feedback cycle
takes hours, identify the expensive stage and establish a shorter local or
provider-free reproduction. Keep artifacts cached by verified input identity;
do not rebuild eighteen packages after an evidence-only edit.

<a name="source-doc-runner-integration-playbook--12-test-with-an-evidence-ladder"></a>

#### 12. Test with an evidence ladder

Use the lowest-cost test that can disprove the hypothesis, then climb to the
actual promised user experience. Each level has a limited claim.

<a name="source-doc-runner-integration-playbook--121-match-the-test-to-the-claim"></a>

##### 12.1 Match the test to the claim

| Level | System exercised | What a pass establishes | What it does not establish |
| --- | --- | --- | --- |
| Static/source inventory | Docs, implementation, declarations | A plausible mapping and explicit gaps | Actual runtime behavior |
| Deterministic contracts | Parsers, reducers, identity/policy/recovery state | Exact normalization and negative boundaries | Real dependency behavior removed by mocks |
| Real dependency with controlled peer | Installed SDK/wrapper/sidecar and synthetic native peer | Wire shape, model pass-through, delivery/ordering, decoding | Model instruction following or provider service behavior |
| Packaged credential-free smoke | Clean install, real binary, initialization/stop | Packaging, platform launch, integrity, cleanup | Authenticated tools, model access, task completion |
| Runner protocol exercise | Real runner/provider, seeded mock control plane | Bounded semantic/protocol behavior | Production DB/UI, real third-party mutation, or remote deployment |
| Product E2E | Real browser/server/DB/runner/provider, selected environment | The selected user workflow and independent outcome | Unselected environments, models, or later binaries |
| Installed canary | Normal installation and ordinary repeated work | Usability of the proposed delivery path | Universal reliability or indefinite operation |

<a name="source-doc-runner-integration-playbook--122-author-reproducible-tests-in-this-repository"></a>

##### 12.2 Author reproducible tests in this repository

The following path uses source and fixtures shipped in this checkout. No previous
campaign, private eval definitions, or personal account history is needed. Provider
credentials and infrastructure are needed only for the explicitly selected live
steps. Author new cases alongside the maintained test families instead of building
a one-off qualification system.

**Provider and transport contracts:** use
[`packages/paperclip-runner/test/`](../packages/paperclip-runner/test/) and the
co-located driver tests. For example, the
[installed ACPX model-selection test](../packages/paperclip-runner/test/acpx-model-selection-package-contract.test.mjs)
loads the actual installed manager and replaces only the provider process with
a controlled peer. Its advertised model list omits the requested model; the
peer records the exact selection and can accept, reject, or acknowledge a
different model. This catches restrictions inside the dependency that mocking
the manager would hide. Add new provider cases through the same boundary.

Cover at least the fragile contracts the new implementation introduces:

- Exact model pass-through, rejection, mismatch, missing acknowledgment, and
  replay after load. No prompt may cross an inadmissible selection.
- Exact instruction content on create and load, including empty input, missing
  proof, mismatched digest/length, and an acknowledgment for the wrong request.
- Native IDs including zero, repeated IDs in a new session, and out-of-order
  callback/tool announcements. Verify the full wrapper/sidecar/decoder path.
- Durable answer delivery, one authorized effect on duplicate submission,
  invalid/stale answers, cancellation during delivery, and provider loss.
- Process shutdown with pending work, child cleanup, late callbacks, and asset
  integrity failures. Assert the intended native boundary was reached.

Use the existing [mock control plane](../packages/paperclip-runner/src/mock-core/)
and [conformance suite](../packages/paperclip-runner/src/conformance/) when a
semantic/protocol check needs Runner plus a controlled server peer. Label synthetic
provider responses as synthetic. A deterministic pass cannot qualify model
behavior. Any additional live protocol campaign is a separate evidence family;
it cannot replace the full product workflow or imply access to archived results.

**Product E2E cases:** the maintained entry points are
[`catalog.ts`](../tests/runner-e2e/catalog.ts),
[`fixture-registry.ts`](../tests/runner-e2e/fixture-registry.ts), and the nearest
case/flow, matcher, result validator, and report test. Follow this sequence:

1. Register a **native-generation** profile for the new provider, using its
   production declaration and a separately explicit acceptance model. Store
   credential binding references, never credential values, in fixture data.
2. Select existing environments and relevant journeys. Add a case only when a
   promised behavior lacks an independent oracle; keep one durable purpose per
   suite. Record expected turns, deadline, spending bound, and cleanup obligations.
   Native sandbox integrations must pass `rolling-web-deployment` and
   `rolling-web-deployment-warm` before cloud qualification.
   The shared suite includes registered native Daytona profiles automatically.
   It replaces the web controller during real work, deletes its entire home,
   checks continuous reads and writes, and requires a later turn to retain the
   native and provider session identity after another empty-home replacement.
   A profile's presence in the matrix is not a passing qualification receipt.
3. Make setup create an isolated company, workspace, agent, and secrets through
   supported APIs. Execute the graded action through ordinary browser/API
   surfaces. Avoid direct database writes and test-only provider shortcuts.
4. Define an expected result independently of the model. For a file task, generate
   a nonce, specify exact bytes, require native edit/read or validation receipts,
   retrieve the actual delivered file, and compare bytes. A fresh follow-up task
   must read persisted state without receiving its expected content in the prompt.
5. For human decisions, wait for an actual native/semantic request, act through
   the browser, reload, and verify one correlated continuation or denial. For
   Stop, observe real pending work first and watch for prohibited effects until
   physical cleanup. Test timeout/provider death/stale answer as applicable.
6. Calibrate each new grader with a valid result and a plausible wrong result:
   missing/extra newline, wrong agent/run/path, truncated receipt, duplicate
   completion, missing artifact, or surviving process. Missing evidence must fail
   or remain inconclusive; it must never satisfy a positive assertion.
7. Register the case, selectors, fingerprints, evidence writer, and report output
   together. Make changes to prompts, fixtures, graders, or runtime identity visible
   in the definition digest. Confirm catalog discovery before a paid run.
8. Retain sanitized reproducible inputs, exact versions, independent expected and
   actual observations, original grade, cleanup, and cost coverage. Include enough
   in the review for another contributor to assess the claim without a private
   dashboard. Keep secrets and raw sensitive traces outside the shareable record.

The [fixture guide](../tests/runner-e2e/FIXTURES.md) and
[test security contract](../tests/runner-e2e/SECURITY.md) describe current runner
mechanics and evidence handling. The acceptance criteria in section 13 are
complete even when a contributor has no access to earlier campaigns.

<a name="source-doc-runner-integration-playbook--123-run-selected-checks-then-the-agreed-live-cells"></a>

##### 12.3 Run selected checks, then the agreed live cells

Start with targeted checks. Existing command entry points include:

```sh
pnpm --filter @paperclipai/paperclip-runner check:acpx-profiles
pnpm --filter @paperclipai/paperclip-runner typecheck
pnpm --filter @paperclipai/paperclip-runner check:runner
pnpm test:e2e:runner:typecheck
pnpm test:e2e:runner:unit
pnpm test:e2e:runner -- --list
```

Run only the relevant layers while iterating. `check:runner` includes Rust and
protocol/replay checks; it is not a paid acceptance campaign. Inspect package
scripts at the selected revision before relying on a command name.

List precise cells before spending:

```sh
pnpm test:e2e:runner -- --list --profile runner-acpx-pi
pnpm test:e2e:runner -- --list --profile runner-acpx-cursor
```

Replace those example profiles with the registered new profile. Choose an exact
ID returned by the catalog and use `--id` for a billable run. The runtime version,
credentials, budget, environment, and image prerequisites must already be satisfied.
`--all` excludes explicit-only suites; its green result cannot imply their coverage.

Use the repository's existing catalog, result validator, classifier, and report
pipeline. Keep protocol-only outcomes separate from Product E2E outcomes in the
ledger. If a separate campaign is explicitly part of the release contract, its
inputs and required evidence must be available to the people executing and
reviewing that contract; an inaccessible historical campaign is not a prerequisite
or substitute for new proof.

For an implementation PR-ready handoff, complete the repository-required checks:

```sh
pnpm -r typecheck
pnpm test:run
pnpm build
```

Run token gates for UI changes and applicable runner/package checks. If maps or
stories change, update their owning annotations/entries and run their generators.
Report omitted, interrupted, failed, and isolated-repeat checks accurately.
Do not convert an incomplete full run into a full pass because focused tests pass.

<a name="source-doc-runner-integration-playbook--13-run-the-product-acceptance-matrix"></a>

#### 13. Run the product acceptance matrix

Select the applicable rows for every promised environment. Mark genuinely
unsupported native features as such before the campaign. The core daily-work,
authority, completion, and cleanup invariants remain mandatory.

| Journey | Action | Independent acceptance evidence |
| --- | --- | --- |
| Normal setup | Install/configure from the ordinary product entry point | Saved provider/model/environment/secret references; real runtime discovered; no candidate override. |
| Task completion | Assign a concrete task and let the harness finish it | Actual provider identity, accepted semantic completion, correct durable task/run state, visible final reply after reload. |
| File/edit/validate/deliver | Create and edit a file, run a specified validation, publish it | Native tool receipts, independent expected bytes, exit/validation evidence, registered download, user can open/use the result. |
| Instructions and skills | Require a behavior from assigned instructions/skill | Native input binding plus observed requested behavior; no hidden test-only instruction that makes the case pass. |
| Questions | Ask, answer in browser, continue | Correct fields/options, exact persisted answer, native delivery, exactly one continuation. Test semantic and native forms separately. |
| Plans | Reject, revise, accept/cancel | Complete displayed revision, correlated delivery, correct post-plan state; no implicit implementation if contract waits for a message. |
| Permission denial | Attempt a controlled marker write under restrictive policy | Real request surfaced; denial delivered; marker remains absent through terminal cleanup; no automatic replay. |
| Pending input + controller restart | Restart after a real request exists, then answer | Same authorized native run/request where supported; one delivery, no duplicate card/result or replacement task. |
| Provider death | Kill the exact owned provider while input waits | Original request expires; stale response rejected; no silently replayed mutation or unsupported restoration claim. |
| Stop | Stop while real work or native permission is pending | Cancel reaches actual native request/process; terminal state and physical cleanup; late responses cannot revive work. |
| Warm follow-ups | Complete three turns on the intended workspace/session | Ordered outputs, no duplicates, selected model/mode retained, explicit conversation/process continuity evidence. |
| Steering and queueing | Steer active work or queue another request where supported | Native acceptance and actual consumption/order; same-turn versus later-turn identity verified. |
| Agent files/memory | Write, restart, read in a fresh task, attempt cross-root access | Exact persisted bytes and scope; fresh task does not receive the expected content in its prompt; cross-root access denied. |
| Failure presentation | Missing assets/key, wrong model, entitlement or provider failure | Specific actionable error, no false success/fallback, no leaked secret or retry storm. |
| Accounting/budget, when promised | Observe measured usage and trigger relevant limit | Verified receipt semantics, deduplication, honest unknowns, actual stop behavior at the supported enforcement boundary. |
| Legacy compatibility | Run the existing direct adapter | Existing behavior remains; no native process, transport, or native-state side effects. |

A database assertion alone is not a browser journey. A screenshot alone is not
an artifact or permission proof. A model's “I tested it” message is not a
validation receipt. A task marked Done with an empty or inaccessible artifact
is not a successful delivery.

Use independent expected values, nonce files, durable receipts, and ordinary
browser controls. Explicit test setup may seed a fixture through supported APIs;
the action being graded must traverse the promised user path. Reload the product
and download the artifact. For interactive output, actually exercise it—for
example, click a generated counter and verify its behavior.

Keep UI assertions consistent with the product. Fix brittle selectors or incorrect
path assumptions without weakening the intended behavioral oracle. The real test
must reach the boundary it claims to test before its result can qualify that
boundary. A Stop test that never saw a pending permission is inconclusive for
pending-permission cancellation even if the final run is cancelled.

<a name="source-doc-runner-integration-playbook--make-the-observer-prove-the-intended-sequence"></a>

##### Make the observer prove the intended sequence

Capture native event origin when it arrives, before asynchronous persistence or
receipt processing can reorder its visible projection. A delayed context-read
notice cannot prove context-before-action merely from its later publication time.
Correlate each receipt by kind and invocation; a valid context receipt plus a
finish receipt must not fail a grader that accidentally assumes one total receipt.

Bind browser assertions to the stable task ID returned by the creation action,
not a model-editable title. Poll for a complete identity-correlated permission
and tool pair; the first partial notice is not enough. Keep observation latency
below the pending-input window—serial slow API reads can consume the window
before the test sends Stop. Preserve deadlines and assertions while fixing the
observer; do not relabel a missed window as exercised cancellation.

Branch the oracle by the observed lifecycle. An active-permission Stop requires
native cancel delivery. A denied turn that already settled cannot dispatch to a
live provider; require its prior settlement, no-effect evidence, and valid server
acknowledgment instead. Do not broadly accept `blocked` or any terminal state.
Local controller PID checks cannot substitute for remote lease, boot/start, and
process-group identity. Merge observed group members without losing a surviving
parent when a short-lived child exits; changing API timestamps are not process births.

<a name="source-doc-runner-integration-playbook--14-diagnose-failures-before-another-paid-attempt"></a>

#### 14. Diagnose failures before another paid attempt

<a name="source-doc-runner-integration-playbook--141-freeze-the-failed-attempt"></a>

##### 14.1 Freeze the failed attempt

Preserve the original grade, source/build/image/model identities, timeline,
native receipts, browser/server state, expected/actual artifacts, cost coverage,
and cleanup result. Record whether the target boundary was reached. A new grader
or offline replay is additional evidence; it does not erase the original attempt.

Use the evaluation guide's classes: product defect, model/provider behavior,
grading/evidence defect, or infrastructure. Record observed failure separately
from inferred cause and confidence. A timeout is a symptom, not a classification.

<a name="source-doc-runner-integration-playbook--142-find-the-first-divergence"></a>

##### 14.2 Find the first divergence

Compare the same identity across the chain:

```text
user request / fixture expectation
 -> native model input and available tool schema
 -> native model tool arguments
 -> wrapper and sidecar output
 -> canonical event / semantic request
 -> accepted control-plane effect
 -> persisted bytes / interaction / task state
 -> browser presentation and grader
 -> process and resource cleanup
```

Examples:

| Symptom | First discriminating check | Appropriate next action |
| --- | --- | --- |
| Valid model rejected | Did the provider receive the requested ID? | Exercise the real dependency's catalog/selection path; remove a wrapper restriction if that is the failing boundary. |
| Required newline missing | Did native write arguments contain the newline? Do stored bytes match? | If the model omitted it, preserve the behavior failure. If transport/storage removed it, fix that boundary with exact-byte regression. |
| Question card answered, run stuck | Was the response durably accepted and delivered to the same live request? | Inspect connection/request identity and delivery receipt; test controller restart with the real dependency. |
| Plan accepted, task fails | Did the accepted tool lifecycle arrive after the callback? Was identity preserved? | Repair correlation/settlement, preserving unrelated-tool rejection and correct waiting state. |
| Agent says complete, task open | Was an accepted semantic completion result produced for this turn? | Inspect authority, contract revision, tool delivery, and terminal event; do not mark Done from prose. |
| Tool JSON complete, no result | Did the provider stream actually finish? | Reproduce unfinished streaming with the real wrapper; do not execute partial input or weaken terminal guards. |
| “No space left” on DB startup | Disk exhaustion or OS IPC/semaphore exhaustion? | Inspect the actual resource; clean only owned/stale resources with proper authority. |
| Cleanup observer failed | Process alive, unreadable, identity drift, or raced with verified exit? | Repair and calibrate the observer; no blanket success on read errors. |
| Works from source, fails installed | Missing package, wrong pin, dynamic import, permissions, or borrowed files? | Reproduce in clean public-layout consumer and fix packaging. |

<a name="source-doc-runner-integration-playbook--143-prove-a-correction-cheaply"></a>

##### 14.3 Prove a correction cheaply

Write the smallest meaningful regression at the owning boundary. Use a real SDK,
installed wrapper, or process when mocking it would remove the defect. Calibrate
an evidence/grader repair on both a valid outcome and a plausible wrong outcome.
Keep denial, stale-input, and no-effect controls intact.

Then rerun the affected paid cell under existing authority, with a new attempt ID
and the correction recorded. Do not loop on unchanged paid failures. Broaden the
rerun only when changed shared behavior or remaining uncertainty warrants it.

If the model cannot reliably perform a required behavior, state that result.
Changing the acceptance model can be a useful decision; it is not a runtime fix
or evidence that the first model passed. Obtain a decision if the model was
explicitly frozen. Similarly, do not drop exact-byte checks simply because a
model repeatedly misses them.

<a name="source-doc-runner-integration-playbook--15-keep-qualification-finite-and-reproducible"></a>

#### 15. Keep qualification finite and reproducible

<a name="source-doc-runner-integration-playbook--151-freeze-a-candidate-not-the-entire-development-process"></a>

##### 15.1 Freeze a candidate, not the entire development process

After the thin slice, normal installation, architecture review, and deterministic
checks pass, record one candidate: application commit, runner/profile/wrapper
identity, lock/dependency state, package hashes, image digest, model/mode, test
definition revision, and grader revision. Keep shipping source separate from
harness/fixture source when they differ.

Do not combine passing cells from unrelated profiles into “all green.” Do not
discard useful historical evidence whenever a report changes either. Use a
change-impact record:

| Change | Evidence impact |
| --- | --- |
| Prose/report-only edit | Preserve measurements; validate report/links. No provider call or runtime rebuild solely for presentation. |
| Fixture/grader correction | Preserve failed attempt and grade; calibrate the new oracle and rerun affected live behavior. |
| Provider adapter/wrapper/native patch | New relevant runtime identity; rebuild affected artifacts and rerun impacted native/product paths. |
| Shared protocol/recovery/instruction path | Identify every affected provider and persisted state; run parity and targeted cross-provider regressions plus impacted live gates. |
| Packaging/image-input change | Rebuild affected artifacts and repeat clean install/startup; assess behavioral impact explicitly. |
| Model/mode change | New behavioral qualification identity; old model results remain historical. |
| Mainline reconciliation | Inspect semantic differences, preserve newer invariants, and document what was retested; never assume a conflict-free merge is behavior-neutral. |

Some changes justify a full campaign; others justify a narrow proof plus retained
earlier evidence. The release decision must name that distinction. A source-level
argument that a dependency patch does not change interaction behavior is not a
fresh paid test of the rebuilt package.

<a name="source-doc-runner-integration-playbook--152-keep-an-operational-ledger"></a>

##### 15.2 Keep an operational ledger

For every live process/job record its actual handle, owner, candidate, selected
cell, start time, expected next observation, deadline, budget reservation, and
cleanup obligation. Reobserve that handle after compaction or connection loss.
Do not restart a job merely because the observation tool timed out. Retire
superseded builds explicitly so they cannot later be mistaken for the candidate.

Keep accepted passes, preserved failed attempts, unattempted gates, blocked gates,
and deferred capabilities separate. Budget accounting includes retries,
infrastructure, and paid review where applicable. Separate measured spend from
reservations and unknowns; a reservation is not a charge.

Persist the resumable campaign record outside temporary directories before a
long pause: candidate manifests, retained grades, sanitized evidence, budget
window/reservations, job handles, outstanding gates, and cleanup obligations.
Store credentials in the supported secret store and record only references.
After interruption, recover this record and inspect existing jobs before running
anything paid. Missing history does not reset a budget, and organization-wide
usage totals do not establish this campaign's spend. Treat unverifiable old
results as reported history, not newly recovered proof.

Report counts by state: for example, **1 passed, 0 failed, 19 unattempted of 20**,
rather than an ambiguous “1/20 passes.” Keep setup-blocked, boundary-not-reached,
failed assertions, and cleanup failures visible. Distinguish the qualified
runtime, local source, published PR head, mergeable candidate, and shipped build.

Reuse authorization already granted. If an actual approval system rejects an
action, record the precise action and stated reason, prepare the bounded remedy,
and continue independent work. Do not infer that all testing needs fresh consent.
Do not broaden a specific “no CI workflow edits” restriction into “no fixture
repairs”; resolve ambiguity against the actual instruction and scope.

When an actual policy gate binds authorization to exact bytes, finish the artifact
and record its destination and digest before asking. Distinguish source upload,
build execution, image publication, and secret transfer; permission for one is not
evidence of permission for all. Retire superseded requests so a late response
cannot publish an obsolete candidate. Reuse approvals wherever they still apply;
do not invent a digest-specific approval requirement where no policy imposes one.

<a name="source-doc-runner-integration-playbook--153-detect-drift-while-there-is-still-time-to-correct-it"></a>

##### 15.3 Detect drift while there is still time to correct it

At a failed paid case, changed candidate, or long build cycle, answer:

1. Which required user outcome is still unproven?
2. What evidence changed since the previous checkpoint?
3. What is the cheapest next observation that can change the decision?
4. Is the current work on that path, or did an optional capability/platform
   become a gate without a deliberate decision?
5. Are we testing the same shipping bytes we intend to deliver?

If progress has become repeated status reports, reworded goals, or rebuilds
without resolving a user outcome, stop expanding the checklist and repair the
execution plan. An autonomous continuation should execute the active objective,
not keep handing the user another prompt to start it. Report the next concrete
action and the real blocker when one exists.

Settle known mainline conflicts and the review dependency graph before the
expensive final campaign. If PRs are split, each layer must include its own
required fixtures/installers and build from a clean checkout against its declared
base. Port by behavior and current ownership: a refactor may move instruction
refresh into a new module that an old provider-list patch never touches. Check
fresh migrations, historical snapshots, and other providers' release identities.
Keep provider-only composition out of shared identity inputs when it needlessly
invalidates another provider's qualification.

Once frozen, reconcile again for a concrete merge requirement or demonstrated
release-relevant change, and assess the exact impact before rebuilding. Unrelated
upstream activity alone is not a reason to restart the entire campaign. Identify
required human review early, but continue the remaining qualification without
asking the user to coordinate a final handoff that is not yet ready.

<a name="source-doc-runner-integration-playbook--16-review-release-and-operate"></a>

#### 16. Review, release, and operate

Perform architecture review before the expensive acceptance campaign. Specifically
search for vendor names in shared contracts, duplicated pins/model policies,
test-only setup in production paths, hidden catalog restrictions, and broad
exceptions to recovery or permissions. Review the actual installed dependency
where a critical assumption crosses it.

Before handoff, establish all of the following:

- The agreed user journeys pass with inspectable evidence and explicit limits.
- Normal setup works from clean packages; the selected remote image is immutable.
- User-visible configuration, diagnostics, secrets, tools, docs, and capability
  claims agree with admission and actual behavior.
- Legacy paths remain intact; persisted historical records remain readable.
- Required tests/build/typecheck, token gates, relevant maps/stories, and PR checks
  are accounted for. The PR uses every required template section.
- Failed attempts retain their grades and diagnoses. Review score, CI green,
  functional acceptance, and release authorization are reported separately.
- Supported models remain caller-selected; qualification examples are labeled.
- Accounting limitations and unavailable richness are visible and actionable.
- Rollout and rollback address fresh admission, already-running sessions, stored
  interactions, task history, artifact access, and recovery.
- A short operator recipe makes the result immediately usable.

Use the existing release workflow for publishing packages/images and deployment.
Merge, publish, deploy, and canary are separate actions even when automation
connects them. If merging deploys automatically, include deployment readiness in
the merge decision. Do not treat an old branch's green CI as the final merged
candidate's proof. Resolve conflicts without replacing newer shared files wholesale.

A good operator recipe says where execution occurs, how authentication is selected,
how to start a task, where files/results appear, how to Stop, how to restart, and
what remains unsupported. “Cursor on the Mac calling Cursor's service” differs
from “a Cursor Cloud Agent VM.” “A test instance is ready” differs from “this
instance completed a real authenticated task.” Make those facts explicit.

Run a bounded canary of consecutive tasks and one interruption/recovery journey
when that is part of the release target. Capture startup and first-use latency,
completion reliability, provider errors, stale interactions, duplicate output,
and cleanup. Use existing observability and run logs; classify any new data by
path under the repository's Telemetry/Observability/run-log rules. Do not send
private prompts, credentials, or reasoning into a new reporting channel.

For Paperclip issue work, upload deliverable files and register work products
before final status, following the [artifact guide](#source-doc-agent-artifacts). Keep raw
private evidence in its proper store; public summaries use sanitized evidence
and immutable references. A local `/tmp` directory is not a release handoff.

<a name="source-doc-runner-integration-playbook--17-lessons-and-remaining-limits"></a>

#### 17. Lessons and remaining limits

The Pi, Cursor, and Copilot work exposed the following failure patterns. Each lesson below
includes its own corrective rule and a test condition; no historical chat, task,
readiness report, or retained private artifact is needed to apply it. These are
regression questions for a new integration, not claims that a defect persists
in the current vendor release.

| Failure pattern | Reusable rule | Reproducible acceptance condition |
| --- | --- | --- |
| Rich implementation and green CI left the ordinary workflow unproven | Separate implementation, qualification, and release | An operator installs, assigns, receives a verified result, and can Stop in each promised environment; record CI and product outcomes separately. |
| Vendor mode and plan semantics spread into shared lifecycle code | Translate vendor behavior at the provider boundary | Review shared contracts for vendor switches; drive equivalent generic plan/decision cases through two providers without adding native method names to controller logic. |
| Moving model restrictions into a manifest retained an unintended product allowlist | Pin runtime bytes separately from caller-selected models | A compatible model absent from discovery still reaches native selection and is accepted only on exact acknowledgment; rejection never silently falls back. |
| Mocked model tests missed the installed dependency's rejection | Mock only the boundary below the dependency being tested | Run the real manager against a peer that omits the requested model from discovery; inspect actual outgoing selection and prompt ordering. |
| A transported system-prompt field was ignored | Verify native create/load delivery before prompt admission, then behavior | Match content digest/length and request/session identity; missing or wrong proof blocks the prompt; a real task follows the assigned instruction. |
| Native callbacks preceded their associated tool announcements | Preserve identity across every decoder and event order | Exercise both orderings, native ID zero, stale revisions, duplicate answers, cancellation, and late delivery; one authorized response reaches the original native request. |
| An upstream runtime upgrade changed delta shapes while initialization still passed | Qualify wrapper compatibility through actual streamed work | Use the pinned runtime and wrapper to stream text, tool arguments, result, and terminal event; verify no truncation, duplication, or stale final text. |
| Wrong file bytes and an incorrect remote-path grader were separate failures | Trace native arguments, bytes, persistence, and grader independently | Independently compare expected bytes at each boundary; calibrate local/remote path checks with correct and wrong agent/run/path identities while preserving original grades. |
| Platform packaging expanded before a usable first slice existed | Tie each platform requirement to the release contract | Finish one authenticated task on the first environment, then clean install and agreed remote target; label build, emulated startup, and native-live proof separately. |
| Same conversation was mistaken for same-process recovery | Prove the continuity actually promised | Record session and owned process identity separately; restart the controller or kill the provider and verify supported restoration, or explicit expiry without replay. |
| Logical cancellation hid surviving work and late effects | Prove Stop at the owned process and side-effect boundaries | Stop actual pending work, watch the prohibited marker through cleanup, reject stale responses, and verify owned children retire. |
| A development checkout concealed packaging gaps | Prove the complete installed execution closure | Install a clean consumer from distributable artifacts with no source loader or ambient-runtime fallback; reject altered dependency/patch/image inputs. |
| Later runtime changes were described using earlier paid passes | Bind every result to exact candidate identity | Change an input, compute its impact, and rerun affected cells; original records retain the old digest and grade. |
| Driver tests passed while setup chose the wrong provider, account, or environment | Qualify normal setup independently of runtime execution | Save/reopen/Test/run/reconnect through the product and direct API; verify exact binding, grants, model, remote target, fresh model choices, and revocation. |
| Text-backed provider fields still had database CHECK constraints | Inspect persisted admission, not just language types | Fresh install and upgrade admit the new provider while preserving existing defaults and historical migration snapshots. |
| Cleanup hid a launcher that stayed alive after native-child death | Exercise spontaneous child loss and stubborn-child termination | Kill the owned child before cleanup, preserve durable question/permission expiry, refuse late input, and bound metadata-probe shutdown. |
| Empty-input tools and split UTF-8 were lost during normalization | Preserve protocol meaning across byte and event boundaries | Valid terminal `{}` remains distinct from missing/partial input; multibyte text survives arbitrary chunk splits; receipts require receiver acceptance. |
| A test never established command/finish overlap or missed the permission window | Make the graded concurrency observable and controlled | Hold/release a finite child around the actual finish request; correlate complete input evidence before timely Stop; keep wrong-order and no-effect controls. |
| Fresh installs and PR layers depended on invisible workspace build state | Qualify clean dependency and artifact resolution | Frozen install, standalone PR-layer checks, final tarball startup, and ordinary remote companion discovery work without borrowed `dist` or explicit qualification paths. |
| Temporary evidence disappeared while unpublished local fixes diverged from the PR | Keep resumable evidence and delivery state durable | Resume from manifests, retained grades, budget and job records; report local, published, mergeable, and shipped status separately without restarting the spending window. |

This playbook does not establish live qualification for any current binary.
Broader model/platform coverage, richer media/diff/child projections, accounting
guarantees, and future provider releases each need explicit evidence. An absent
native capability must remain visibly unsupported or have a separately described
product mechanism; it cannot inherit another provider's support label.

---

<a name="source-doc-acp-run-lifecycle"></a>

## ACP run lifecycle

来源 `doc/acp-run-lifecycle.md`

<a name="source-doc-acp-run-lifecycle--acp-run-lifecycle"></a>

### ACP run lifecycle

This document describes how one ACP agent run starts, runs its turn, and releases
its resources. It covers the run coordinator, the six run resources, the
settlement order, the server-owned staging lease, and the known limitations.

<a name="source-doc-acp-run-lifecycle--the-run-coordinator"></a>

#### The run coordinator

One `run()` coordinator owns one attempt. It sequences four steps in a fixed
order:

1. **Startup.** Bring up the runtime and establish the session.
2. **Turn.** Run the agent turn against the ready runtime.
3. **Settlement.** Release every resource the run acquired.
4. **Result reproduction.** Return the external result to the caller.

The coordinator holds the routing table as data. It reads the startup outcome and
routes on it:

- A build failure or a partial-bridge failure throws from startup. The coordinator
  replays the startup-rollback entries and rethrows the original error.
- A runtime-create, handshake, missing-handle, or configuration failure produces a
  settle result. The coordinator settles the resources, then reproduces the error
  result.
- Every other startup outcome produces a ready result. The coordinator runs the
  turn, settles the resources, then reproduces the turn result.

The coordinator has no catch around the turn: the turn never rejects and returns a
typed completion. The coordinator reproduces the external result AFTER settlement,
so a caller never observes a result before the run releases its resources.

<a name="source-doc-acp-run-lifecycle--the-six-run-resources"></a>

#### The six run resources

A run resource ledger holds the resources between acquisition and settlement. The
ledger is the single owner. The closed set of run resources is:

- `acp_runtime` — the composite of the runtime, the session handle, and the child
  process. `runtime.close()` is the one release boundary for all three.
- `staged_runtime` — the workspace and the runtime staged into the sandbox, plus
  the one-time host-side cleanup of the staged temporary files.
- `control_bridge` — the control-plane callback bridge.
- `agent_bridge` — the agent process-session bridge.
- `managed_home` — the per-run managed-home copy-back hook.
- `staging_lease` — the per-session staging lease.

The host lane acquires only `acp_runtime`. The sandbox lane also acquires the
staging and transport resources. Each resource enters the ledger the moment it
exists, so the settlement always closes it, even on an early failure.

<a name="source-doc-acp-run-lifecycle--the-settlement-order"></a>

#### The settlement order

The sandbox agent bridge passes small command envelopes through its launch
environment. When the encoded envelope exceeds 64 KiB, it uploads the envelope
in bounded chunks to a private session directory instead. This avoids the Linux
limit on one argument or environment string when retry context grows. The
wrapper reads and deletes the file before spawning the agent; bridge teardown
removes it if startup fails. The child's environment values remain unchanged.
If the launch shell fails before the wrapper emits a protocol event, the run
log retains the shell's stderr alongside the exit code.

The process-session bridge also writes one bounded terminal diagnostic to the
run's stderr. It distinguishes a remote event, input delivery failure, output
poll failure, output stream failure, and unexpected authenticated proxy closure.
Exit codes and signals are validated; unavailable values are `unknown`. The line
contains no raw error message, command, path, or environment value. It records
the first observed terminal event, not proof of remote shutdown. An error frame
drains to the local proxy before the connection closes, and a failed or stalled
diagnostic write does not delay failure delivery or teardown.

The settlement sequence is the one live cleanup owner for every settled path. It
claims the ledger once, makes the pure reuse decision, then runs the ordered
steps:

1. `end_session` — close every runtime the reuse decision did not transfer, and
   drop the warm entry when it closes.
2. `settle_reuse` — perform the decision. A save transfers the reuse candidate to
   the site store; every other case discards it.
3. `stop_transport` — stop both bridges in one settled batch.
4. `sync_back` — run the site sync-back (the managed-home copy-back).
5. `release_staging_lease` — release the staging lease last (see below).

An error policy governs every step: a step records its error, and the later steps
still run. Every step is a no-op on an empty resource slot.

The reuse decision is pure and runs before any close. A save is eligible only when
a candidate exists, the settlement cause permits a save, and no run-scoped
credential that the candidate would carry into the store remains valid.

<a name="source-doc-acp-run-lifecycle--the-server-owned-staging-lease-outer-context"></a>

#### The server-owned staging lease outer context

The staging lease is a per-session lease. Only one run of a session may stage into
the same remote workspace at a time. A second run of the same session waits on the
lease until the first run releases it.

The lease releases as the run's final act, after the coordinator settles every
other resource AND reproduces the result. This ordering keeps a same-session
second run blocked on the lease until the first run fully returns, so the second
run never re-stages into a workspace the first run still uses. The release runs in
a `finally`, so an earlier teardown fault never strands the lease.

<a name="source-doc-acp-run-lifecycle--per-phase-run-log-events"></a>

#### Per-phase run-log events

The run writes one [run-log event](run-log-events.md) per named lifecycle
phase, to the `heartbeat_run_events` table. This event is not a Paperclip
Telemetry event and not an OpenTelemetry export. Each event carries only the
phase name, the wall-time duration, and the outcome (`ok` or `failed`). The
phase name is one member of a closed allowlist. An event never carries a
command, an argument, a path, an environment value, or a raw identifier. A
run-log write failure never fails the run.

<a name="source-doc-acp-run-lifecycle--known-limitations-and-deferred-work"></a>

#### Known limitations and deferred work

- **Host-lane runtime reuse is disabled.** A run-minted API key is a stateless
  token that the control plane never revokes on run end. A warm host runtime would
  carry a still-valid credential into the next run. The host lane therefore closes
  and relaunches on every run, rather than keeping the runtime warm, until a
  run-scoped credential rebind protocol exists.
- **The sandbox staged-files reuse stays enabled.** Its reuse payload carries no
  credential, so a compatible resume reuses the already-staged runtime.
- **The per-phase run-log events record the duration and the outcome only.**
  They never change run control flow.

---

<a name="source-doc-agent-commentary"></a>

## Agent complaints and suggestions

来源 `doc/agent-commentary.md`

<a name="source-doc-agent-commentary--agent-complaints-and-suggestions"></a>

### Agent complaints and suggestions

Agents submit incidental feedback into the current instance's `agent_commentary`
table. Complaints preserve a raw reaction; suggestions describe an improvement.
Both are free-form, internally attributed records, not anonymous feedback.

<a name="source-doc-agent-commentary--agent-entry-points"></a>

#### Agent entry points

Skill-capable legacy adapters automatically receive `complain` and
`suggestion-box` alongside the `paperclip` operational skill, including existing
agents with empty optional-skill selections. The shared helper lives in that
operational skill at `scripts/submit-agent-commentary.mjs`. It reads the body
from stdin and uses the existing `PAPERCLIP_API_URL`, `PAPERCLIP_API_KEY`,
`PAPERCLIP_COMPANY_ID`, and `PAPERCLIP_RUN_ID`. The helper uses the existing
Node.js runtime with no additional dependencies; custom runtimes can call HTTP
directly. Sandboxed runs use the callback bridge.

Native runs receive `submit_complaint({body, idempotencyKey})` and
`submit_suggestion({body, idempotencyKey})` in standard, ask, and planning modes.
Specialized completion-review runs retain their restricted tool set. Native
submission uses the bound authority without a shell or API credential.
Submit before finishing the run.

Instructions closely adapt Warp's
[complain](https://github.com/warpdotdev/common-skills/blob/main/.agents/skills/complain/SKILL.md)
and [suggestion-box](https://github.com/warpdotdev/common-skills/blob/main/.agents/skills/suggestion-box/SKILL.md)
skills, with their MIT notices included. Paperclip changes the transport,
attribution, suggestion form, and size limit. Agents submit proactively when
warranted, without routine previews or announcements, then continue working.
Answer truthfully if a user asks about feedback or submitted content. Operators
can exclude these legacy skills through the existing runtime skill policy.
Brevity and at most three suggestions per run are guidance, not server quotas.
Do not report the same incident through both paths or retry failed submissions.

<a name="source-doc-agent-commentary--http-contract"></a>

#### HTTP contract

`POST /api/companies/:companyId/agent-commentary` accepts an authenticated agent
and its active run (`Authorization: Bearer …`, `X-Paperclip-Run-Id: …`):

```json
{"kind":"suggestion","body":"The tool returned before persistence completed. Wait for the write before returning success.","idempotencyKey":"write-completion-1"}
```

Only these three fields are accepted. Identity and the optional task reference
are server-derived. Board callers cannot impersonate agent feedback. Native runs
use their dedicated tools rather than this legacy HTTP path.

Bodies must contain non-whitespace text and may contain up to 524,288 JavaScript
string code units, matching ordinary issue documents. No truncation is applied.
Existing 10 MiB HTTP and callback bridge request limits remain. Keys are nonempty
and at most 240 characters.

Creation returns HTTP 201 with `{id, kind, createdAt, replayed:false}`. Identical
replay in the same company/run returns HTTP 200 with the same ID and timestamp
and `replayed:true`. Conflicting key reuse returns 409. Invalid input returns 400;
invalid authority returns 401/403; storage failure returns a sanitized 503.
Authorization precedes replay. The helper accepts an optional second argument
for a stable key, generating one otherwise. It makes one request with a
10-second HTTP deadline and exits zero on failure with a content-free diagnostic.
It never follows redirects with credentials or claims an uncertain write succeeded.

<a name="source-doc-agent-commentary--storage-and-inspection"></a>

#### Storage and inspection

Rows contain company, agent, run, nullable issue, kind, body, retry key, payload
hash, and timestamp. Known run secrets and credential syntax are redacted before
storage; instructions remain essential because redaction cannot guarantee
secrecy. Writes and one content-free activity record commit together. Feedback
bodies are excluded from HTTP diagnostics and dedicated mutation receipts.

Browse feedback at Audit → Commentary (`/activity/commentary`). The page has
text search, agent/type filters, 50-message pages and a full-message dialog with
task/run context. Filters, page offsets and selected messages have shareable
URLs (`?entry=<message-id>` opens a message directly).

The board-only read API is `GET /api/companies/:companyId/agent-commentary`
(`agentId`, `kind`, `q`, `limit` up to 100, `offset`) and
`GET /api/companies/:companyId/agent-commentary/:id`. Both require company access
and `commentary:view`. All human company roles, including viewers, receive this
permission by default. The upgrade migration grants it to existing active human
members without changing existing commentary grants. Human invitation approval
adds the default to saved grant lists that omit it, including older invitations,
while preserving an explicit commentary grant's scope. Commentary access does not
grant agent-action audit access, detailed audit filters or audit CSV exports;
those retain `audit:view_agent_actions`. Source-task privacy filters previews, counts and
details. List results contain at most 280 characters
per message; the full body is loaded only on opening a message. Feedback whose
source task was deleted stays hidden, using the task binding retained on its run.

There is no notification, automatic task creation, or external forwarding.
This is separate from first-party Telemetry, OpenTelemetry
Observability, and the run log. Ordinary provider transcripts can still contain
submitted tool arguments; there is no anonymity or ephemeral-storage promise.

Authorized operators inspect the instance database, for example:

```sql
SELECT id, kind, body, agent_id, run_id, issue_id, created_at
FROM agent_commentary
WHERE company_id = '<company UUID>'
ORDER BY created_at DESC;
```

The service enforces company/run ownership. Foreign keys clear the task reference
on task deletion and cascade deletion with its run, agent, or company. Normal
logical database backups include these rows. No retention scheduler or backfill.

<a name="source-doc-agent-commentary--verification"></a>

#### Verification

Focused coverage lives in `server/src/__tests__/agent-commentary.integration.test.ts`,
`agent-commentary-helper.test.ts`, `agent-commentary-skills.test.ts`, the shared validator tests, and the HTTP logger
and sandbox callback bridge suites. These exercise real PostgreSQL and routes,
atomic audit rollback, replay races, authority changes, deletion, default mounts,
Unicode, and the exact document-body boundary.

The opt-in live smoke uses existing Codex login credentials, copied to a private
temporary home, and a disposable instance database. It calls the real legacy
adapter and production native-session executor. It incurs normal provider usage:

```sh
node cli/node_modules/tsx/dist/cli.mjs server/scripts/verify-agent-commentary-live.ts
```

To run the same checks on real Daytona sandboxes, install the standalone
provider's dependencies, provide its API key and an immutable image reference,
and specify a Linux amd64 runner built from this checkout:

```sh
pnpm --dir packages/plugins/sandbox-providers/daytona install --frozen-lockfile
PAPERCLIP_LIVE_ENVIRONMENT=daytona \
PAPERCLIP_LIVE_DAYTONA_ENV_FILE=/path/to/private.env \
PAPERCLIP_LIVE_LINUX_RUNNER=/path/to/linux-amd64/paperclip-runnerd \
PAPERCLIP_LIVE_EVIDENCE_PATH=/tmp/commentary-evidence.json \
node cli/node_modules/tsx/dist/cli.mjs server/scripts/verify-agent-commentary-live.ts
```

The private env file needs only `DAYTONA_API_KEY` and
`PAPERCLIP_E2E_DAYTONA_IMAGE` (`...@sha256:...`). Alternatively, export those
variables directly. A positional `legacy` or `native` argument selects one path.
For a current Linux runner, add an export stage to a temporary copy of the root
Dockerfile and build it with `--platform linux/amd64 --target commentary-runner-export
--output type=local,dest=/tmp/commentary-runner-linux`:

```dockerfile
FROM scratch AS commentary-runner-export
COPY --from=runner-build /app/packages/paperclip-runner/runner/target/release/paperclip-runnerd /paperclip-runnerd
```

The smoke calls the production Daytona provider hooks for creation, execution,
file transfer, private ingress, and confirmed deletion. Legacy feedback crosses
the sandbox queue callback bridge. Native feedback crosses the runner's private
WebSocket and live tool authority. The current Linux runner is staged and
verified independently of the base image. Fixture setup creates authority;
the real agent submits all feedback. This is a focused feedback transport smoke,
not a full Runner E2E catalog qualification or browser onboarding test.

Both paths passed locally and on Daytona on 2026-10-06. Each persisted one complaint and one suggestion
with company, agent, run, and task attribution; each then wrote the continuation
marker. Both exited zero, left task status unchanged, created no task comments,
and recorded two content-free activity entries. The script emits the attributed
row IDs and timestamps as evidence, optionally saves a JSON report, and deletes
its temporary data, credentials, and remote sandboxes. Remote reports are emitted
only after confirmed sandbox deletion.

The Daytona verification used base image
`ghcr.io/paperclipai/paperclip-daytona-runner@sha256:b81a86d5242088f9d832666a411f09da7438d92e99f9962ccf88ebe439cd3b32`
and the Linux runner built from `abf47b5953d14aa7a8dbf2941460b5df8a4d66c3`
(binary SHA-256 `c794141152ae2e2986da0df14b01a54e4448949e06ec4031c83bad8a9fff8bac`).

| Environment | Runner | Complaint row | Suggestion row | Submitted at (UTC) |
| --- | --- | --- | --- | --- |
| Local | Legacy Codex | `59413a00-1de2-4bb1-bcc6-9c4b54c64aa6` | `3db2364d-3e15-4f47-846f-875d3902999d` | 20:35:10 |
| Local | Native Codex | `5da22b5f-41df-4de5-8ba0-d9345ab01267` | `2d5abe17-dd41-403c-a5ee-4729f2d58921` | 20:35:26–20:35:27 |
| Daytona | Legacy Codex | `27c9d0aa-8477-409f-9da0-e8ffa48dee50` | `209681c9-d1e9-4ce1-999e-48fa07692389` | 20:33:07–20:33:09 |
| Daytona | Native Codex | `6eb001bb-4bcf-43f7-8717-f662f53dc7c3` | `77c383d8-a997-49e5-a33e-25c70e15c0b2` | 20:31:54 |

---

<a name="source-doc-agent-configuration-yaml"></a>

## Agent configuration YAML

来源 `doc/agent-configuration-yaml.md`

<a name="source-doc-agent-configuration-yaml--agent-configuration-yaml"></a>

### Agent configuration YAML

Status: v1, compact editor updated October 29, 2026.

The **Advanced** tab at `/:companyPrefix/agents/:agentRef/advanced` edits an
agent's settings as one YAML document. It covers the configuration tabs through
their existing APIs. The database and resource services remain authoritative;
this is not a file on the agent's computer or a harness-specific format.

<a name="source-doc-agent-configuration-yaml--coverage"></a>

#### Coverage

| Settings surface | YAML location | Save behavior |
| --- | --- | --- |
| Agent identity / profile | `spec.name`, `role`, `title`, `icon`, `appearance`, `reportsTo`, `capabilities`, `metadata` | Existing agent update, including avatar appearance and reporting relationships. |
| Harness / Runtime | `spec.adapterType`, `adapterConfig`, `runtimeConfig`, `defaultEnvironmentId`, `budgetMonthlyCents` | Existing adapter, environment, AI connection, heartbeat, run-policy and budget validation. Adapter-specific extensions are preserved. |
| Instructions | `spec.instructions` | Bundle mode, root, entry file, and editable text files. Managed files and entry revisions enforce concurrency preconditions; omitted files are preserved; `null` deletes a named file. Legacy prompt templates stay in Instructions unless explicitly supplied. |
| Skills | `spec.skills` | Desired skill keys and version pins, synchronized through the skills API. |
| Secrets & variables | `spec.adapterConfig.env`, `adapterConfig["access.<ALIAS>"]`, `spec.secrets` | Environment values, secret references, API-delivery bindings, creation, rotation, metadata/status updates, and proposal decisions. |
| Tools | `spec.tools` | Direct connection installs, profile bindings and definitions, and agent-scoped policies. Inherited access remains in the Tools tab. |
| Channels | `spec.channels`, `spec.channelOperations` | Existing endpoint settings, communication instructions, execution defaults, resource selection, setup/credentials and lifecycle actions, creation, and identity revocation. |
| Permissions / Trust | `spec.permissions` | Agent creation, skill creation, task assignment, trust preset and full authorization policy, including allowed projects in `authorizationPolicy.trustBoundary.projectIds`. |
| API Keys | `spec.apiKeys` | Explicit create and revoke operations; key metadata remains in the API Keys tab. New tokens appear once outside the YAML. |
| Revisions | `spec.revisions.restore` | Restore an existing revision, as the only operation in a save; history remains in the Revisions tab. |

Read-only information stays read-only: organization-wide inherited access,
immutable history, binary instruction assets, live status/spend, and provider
connection state. Interactive provider login/OAuth and approval flows still use
their normal UI. The YAML can select existing accounts/connections and configure
channel credentials; it cannot synthesize provider consent or export stored
credential values. AgentMail provisioning remains owned by its connection flow.

<a name="source-doc-agent-configuration-yaml--document-contract"></a>

#### Document contract

```yaml
apiVersion: paperclip/v1
kind: Agent
spec:
  name: Codie
  role: engineer
  adapterType: codex_local
  adapterConfig:
    model: gpt-5
    cwd: /workspace/project
    env:
      SERVICE_TOKEN:
        type: secret_ref
        secretId: 11111111-1111-4111-8111-111111111111
        version: latest
  runtimeConfig:
    heartbeat:
      enabled: true
      intervalSec: 3600
  budgetMonthlyCents: 10000
  instructions:
    mode: managed
    entryFile: AGENTS.md
  skills:
    - paperclip
  tools:
    profiles:
      - profileKey: engineering
```

This illustrates the compact format; model, paths, and references depend on the
installation. The default editor contains agent-specific settings and references.
It does not embed company catalogs, inherited profile definitions, history,
credential metadata, or instruction file contents. Empty commands, unset nullable
fields, zero budget, empty maps/lists, and standard permission defaults are omitted.
Unpinned skills use their key strings. Non-default values remain explicit.

`apiVersion`, `kind`, and `spec` are required. All settings inside `spec` are
optional when editing an existing agent. Omission preserves the saved value,
including omitted instruction files, tool subsections, channel settings, and
permissions. To clear a value, supply its supported empty value explicitly:
`title: null`, `skills: []`, `tools: { profiles: [] }`, or `adapterConfig: {}`.
An explicit list replaces that list. An explicit adapter/runtime/metadata map
replaces that map. The one adapter exception is hidden legacy `promptTemplate`:
omission preserves it, and an explicit empty string clears it.

All settings remain expressible. Add an optional section when needed. Use the
owning settings tabs to inspect instruction contents, available profiles,
inherited access, API key metadata, secret proposals, and revision history.
A supplied legacy `observed` block is read-only; remove it before editing an old
export. Unknown fields remain errors. Open adapter/runtime/metadata maps retain
their existing extension contracts. Future incompatible changes require a new
API version.

Executable contracts:
[core document](../packages/shared/src/agent-configuration.ts) and
[resource sections](../packages/shared/src/agent-configuration-resources.ts).
Resource inputs reuse the owning APIs' validators, including trust-policy,
secret, channel, skill, and tool validators.

<a name="source-doc-agent-configuration-yaml--resource-semantics"></a>

#### Resource semantics

<a name="source-doc-agent-configuration-yaml--instructions-and-skills"></a>

##### Instructions and skills

`instructions.mode` is `managed`, `external`, or `null` for an unconfigured
bundle. `external` requires an absolute `rootPath`. File names and `entryFile`
are relative paths; traversal and absolute file names are rejected. File
contents are omitted from the default YAML. The Instructions tab owns
normal content editing. To edit a file inline, add `files: { workflow.md: "text" }`
under `instructions`; only named files are changed. Each text value supports up
to 1 MiB. Use `files: { workflow.md: null }` to delete that file. Omitted files
and an empty `files: {}` are preserved. The entry file cannot be removed.
Binary/read-only/virtual files remain visible in Instructions. A legacy virtual
prompt template can still be edited explicitly with `adapterConfig.promptTemplate`.
It is hidden by default and preserved when another adapter setting changes.
Managed root paths are assigned by Paperclip and omitted from the default YAML.

Changing the mode, root, or entry file is a separate save from editing file
contents. That save loads the destination files without writing the old YAML's
contents over them. The native bundle service may seed an empty destination or
a missing entry file from the previous bundle. Review the freshly loaded files
before editing them. A managed root is assigned by Paperclip; choose `external`
mode to select another directory.

Skills accept a key string or `{ key, versionId }`; `versionId: null` follows
the current version. An empty list unassigns skills through the normal sync
API. These keys are organization-library references, not embedded skill source.

The `instructionsBundleMode`, `instructionsRootPath`, `instructionsEntryFile`,
`instructionsFilePath`, and `paperclipSkillSync` adapter keys are represented by
the dedicated sections. Direct edits to those adapter keys are rejected so two
sections cannot disagree about the same setting.

<a name="source-doc-agent-configuration-yaml--tools"></a>

##### Tools

`tools.connections` contains only selected direct agent installations.
Each row has `connectionId`; omitted `installed` means `true`. Use
`installed: false` or remove a row from an explicitly supplied list to uninstall.
Inherited company installations remain in Tools. Removing a direct installation
row has the same effect as `installed: false`. Saves preserve other agents'
installations. Company installations cannot be overridden here.
The installation service can add an access profile and binding for an installed
connection. The compact reload references those generated profiles by key.

Existing profiles normally use a reference: `{ profileKey: engineering }`.
`profileId` is also accepted. If both are provided, they must identify the same
company profile. Optional `priority` and `metadata` affect only this binding;
omission preserves an existing binding or uses 100/null for a new one.
A reference never updates the shared definition. Omit `tools.profiles` to
preserve bindings; use `profiles: []` to unbind all direct profiles.

To create a profile or explicitly edit its definition, supply:

```yaml
profileId: null # null creates a profile; an existing ID binds/edits it
updateSharedDefinition: false
priority: 100
metadata: null
configuration:
  profileKey: engineering
  name: Engineering
  description: null
  status: active
  defaultAction: deny
  metadata: null
  entries:
    - selectorType: tool_name
      effect: include
      toolName: get_repository
```

The profile configuration uses the native profile/entry schema. Profiles can
be shared: editing a profile's definition affects every binding to that profile.
When other targets share it, changes to the definition require explicitly
setting `updateSharedDefinition: true`. The flag resets after reload; changing
only the flag does not write anything. Binding an unchanged shared definition
does not require the flag. Use `profileId: null` for a separate profile.
Removing a profile row from an explicitly supplied list only unbinds it from
this agent. Available profile definitions remain in Tools.

Keep existing profile and policy fields explicit. Removing a field from an
existing definition is rejected because the native PATCH would otherwise
preserve its old value. Use the field's supported empty value to clear it.

Policies use `{ id, configuration }`, with `id: null` creating a policy.
Configuration includes `name`, `description`, `policyType`, `priority`,
`enabled`, `selectors`, `conditions`, and `config`. Policies in this section
must target only this agent; newly created policies are scoped to it. Removing
a row deletes that agent-scoped policy. Shared/inherited policies remain read-only in Tools.

<a name="source-doc-agent-configuration-yaml--channels"></a>

##### Channels

Each `channels` row has immutable `id`; `provider` can be omitted or must match
the saved provider. Omitted `settings` and `resources` preserve their saved values. Settings follow the native endpoint update contract:
`executionDefaults`, `communicationInstructions`, `allowUnlinkedPeople`,
`allowDirectMessages`, `requireAtMention`, `allowGroupChats`, `slackApp`, and
`slackSetupMethod`, where applicable. Omitted settings fields are preserved; an explicit empty value clears a field
where its native API supports it. Resources contain `{ id, enabled,
executionDefaults }`; removing a resource row disables it. Removing a channel
row removes the endpoint using its existing setup API.

`channelOperations.create` accepts the native creation fields (`provider`,
optional `applicationId`, `name`, `slackApp`, `slackSetupMethod`); the current
agent ID is supplied by the editor. Save creation first to obtain its endpoint
ID before adding setup commands. `setup` accepts `{ id, input }`, where input
has an `action` (`configure`, `verify`, `pause`, `resume`, `reconnect`, `remove`)
and optional `credentials` or Photon configuration. `revokeIdentityLinks`
accepts `{ endpointId, principalId }`. Provider authorization is still enforced
by the channel service. IDs, resources, linked people, and state are available
in the Channels tab.

An endpoint cannot be removed and also edited, configured, or have its identities
revoked in the same save. Duplicate setup commands and identity revocations are
rejected before any writes.

<a name="source-doc-agent-configuration-yaml--secrets-api-keys-and-revisions"></a>

##### Secrets, API keys, and revisions

Use `secret_ref` and `user_secret_ref` bindings for existing credentials.
`secrets.create` accepts `{ secret, bind: { env: [], api: [] } }`; `secret` follows
the create-secret contract (name/key, provider, value or external reference,
provider configuration and metadata). After creation, `bind` can attach its ID
to environment names or API aliases. An empty bind creates without attaching.
`rotate` and `update` accept `{ id, input }` using their native contracts.
`proposals` accepts `{ id, decision: approve|reject, reason? }`; rejection
requires a reason. Secrets and pending proposals remain in Secrets & variables.

New secrets must use distinct binding targets. A target cannot also be edited
in `adapterConfig` in the same save. Binding targets are checked again before
creation and before the revision-guarded binding update. If creation succeeds
but binding fails, the receipt identifies the created secret; reload before
deciding how to bind it.

`apiKeys.create` accepts `{ name, scope }`; scope uses the existing agent key
schema, with `{ kind: standard }` as the default. `apiKeys.revoke` contains key
IDs. Tokens returned by creation appear outside the YAML and are not stored in
the configuration query cache. Copy them before leaving the page. Previously
issued tokens cannot be retrieved.
Duplicate creation names within one save are rejected.

`revisions.restore` accepts an existing revision ID or `null`. Restore must be
the only change in that save. It uses the same rollback operation as the
Revisions tab and restores only the fields covered by that revision; it is not
a rollback of all external resources.

Empty operation lists are omitted after a successful save/reload. Commands are
not replayed from history. Read-only history and catalogs are excluded from YAML. Lifecycle commands for the agent itself (pause, resume,
terminate) are actions outside configuration.

<a name="source-doc-agent-configuration-yaml--yaml-secrets-and-save-guarantees"></a>

#### YAML, secrets, and save guarantees

The parser accepts one YAML 1.2 mapping containing JSON-compatible values.
Duplicate keys, multiple documents, aliases, anchors, explicit tags, merge
keys, non-string mapping keys, non-finite numbers, and prototype-related keys
are rejected. Documents are limited to 8 MiB and 50 levels of nesting. Syntax
errors include a location; schema errors identify a field path. There is no
interpolation, shell evaluation, include directive, or parser file access.
Comments and formatting are not persisted; saving/reloading regenerates YAML.
Changing only comments or mapping order does not write resources.
The editor shows **No configuration changes** and keeps Save disabled when the
operation plan is empty, including when an optional section is omitted.

The initial core read checks configuration access before related resources are
loaded. Failed reads are shown as errors, never substituted with empty resource
lists. The editor validates document structure, known references, explicit
clears, and conflicting operations before enabling Save. Expand the change
summary to review the ordered operations, including removals and shared profile
edits. Domain-specific authorization, validation, and normalization still run
at each API write; not every server rejection can be predicted in the browser.

Saving refreshes the snapshot before the first mutation. A changed core revision or an
edited resource section that has changed elsewhere rejects the save. Concurrent
changes to untouched resource sections are preserved. These are preflight
checks, not a transaction spanning all resources.

Core changes use `PATCH /api/agents/:id` with
`expectedConfigurationRevision`, checked again under the row lock. Removing an
adapter key uses `replaceAdapterConfig: true`. The opaque revision uses a
domain-separated HMAC with the instance's private signing key. Credential edits
invalidate an open draft without exposing a public credential digest. Rotating
the signing key requires reloading open editors. Server processes for one
instance must share that key. File-based rotation takes effect on the next
revision calculation without a server restart. Managed instruction files and
entry revisions enforce hash/revision preconditions. External supporting file
writes/deletions do not enforce these preconditions. Other resources retain
their own API guarantees; changes between preflight and an unversioned resource
write are not atomically protected. Every mutation uses its existing company/actor authorization,
approval, validation, audit and revision behavior.

A multi-resource save runs sequentially and is **not atomic**. On an interrupted
save, the editor retains the draft, reports completed steps and the failing
step, preserves any credential receipts, and disables Save until **Reload
saved**. Reload reveals current state and clears pending operations so retrying
cannot blindly duplicate a successful creation. A network failure may mean the
last operation committed even when its response did not arrive. No writes are
automatically retried. Double-clicking Save starts one operation, the editor
and Reload are disabled during saving, and agent navigation is held until it
settles. Dirty drafts use the agent page's unsaved-navigation guard. Closing the
browser cannot cancel or roll back requests already sent.

A successful save reloads canonical state, clears command lists, and displays
any normalization warnings returned by the server. CEO agents and agents that
can create agents must explicitly retain task assignment authority.

Stored inline credentials use `***REDACTED***`. An unchanged marker at its
original location preserves its saved value. Removing the key removes that
setting; replacing the full value supplies a new value under normal validation.
For revision-guarded core saves, the server restores unchanged masked subtrees
before validation; moved/partially edited redactions are rejected. Secret
references are never resolved into values. New secret/channel credential inputs
are one-time commands and disappear after canonical reload. This document is
an editable settings view, not a portable credential backup.

No background polling, database migration, or new authorization bypass is
introduced by the editor.

<a name="source-doc-agent-configuration-yaml--verification"></a>

#### Verification

Run the browser acceptance suite against its disposable checkout instance:

```sh
pnpm exec playwright test --config tests/e2e/playwright.config.ts tests/e2e/agent-configuration.spec.ts
```

The suite checks compact output with large company catalogs and instruction
files, sparse saves, profile-key bindings, resource saves and explicit clears, one-time key receipts, secret
redaction, stale drafts, a lost creation response, instruction relocation, and
revision restore through real APIs. It enables and restores the Beta skills and
chat connector flags. Its local MCP fixture provides a connection target; it
does not qualify provider login or agent execution.

The lifecycle regressions can use a dedicated external PostgreSQL database when
embedded PostgreSQL is unavailable. Set
`PAPERCLIP_AGENT_LIFECYCLE_TEST_DATABASE_URL` to a database ending in `_test`
before running `server/src/modules/agent-lifecycle/__tests__/lifecycle.test.ts`.

---

<a name="source-doc-agent-files"></a>

## Persistent agent files

来源 `doc/agent-files.md`

<a name="source-doc-agent-files--persistent-agent-files"></a>

### Persistent agent files

Each managed agent has one current directory, scoped by company and agent. The
Instructions Editor reads and writes this directory. `AGENTS.md` (or the
configured entry) is one file in it. Agents may create ordinary files and nested
folders for notes, memory, and other personal working material. Files in the
task working directory remain task files.

Agents can edit their own managed files under the responsible user’s current
target permissions. Access to another agent’s files additionally requires the
caller’s own target-scoped configuration permission; shared company membership
or a responsible user alone does not grant peer access.

<a name="source-doc-agent-files--layout"></a>

#### Layout

`PAPERCLIP_DURABLE_AGENT_FILES=true` opts managed files into shared storage. This
requires the database migration that creates `agent_file_roots` and the existing
S3 application-storage configuration. Postgres holds the current manifest; S3
holds immutable file bytes. Saves publish their bytes before committing the
manifest, and the local `instructions/` directory becomes a disposable projection.
Cold projections download at most eight files concurrently, verifying every size
and digest before replacing the previous directory. A failed download cancels
and awaits its sibling transfers before temporary-file cleanup. The existing
30-second restore deadline and separate file-transfer database pool still apply.

An existing durable head remains authoritative when the opt-in is disabled.
Disabling S3 or rolling back to a binary unaware of durable heads is unsupported.

For existing installations, import from the server that still owns the original
files while writers are stopped, and verify every managed agent before removing
its filesystem. A replacement that has no durable head and cannot access the
original managed directory returns `AGENT_FILES_MIGRATION_REQUIRED`; it must not
publish an empty replacement. The `file-sync/durable-adoption.json` receipt retains
the pre-write import manifest across a failed first transaction. It is only a
local import retry aid; after the head commits, a replacement requires neither
that receipt nor any other file from the old server.

The storage opt-in is not a zero-downtime deployment qualification. Readiness,
HTTP draining, active execution, event delivery, Cloud rollout, and rollback have
separate acceptance checks. Superseded and uncertain-upload objects currently
remain retained until the explicit bounded object cleanup described below.

The host directory keeps its existing physical location:

```
<instance>/companies/<company>/agents/<agent>/
  instructions/                 current agent files (editor)
    AGENTS.md
    notes/
    any-supported-file
  file-sync/                   controller-only operational state
    adopted.json
    canonical-manifest.json   metadata/hash cache, no file contents
    runs/<initial-run>/
      owner.json              current run owning the writable copy
      live/                   writable copy for the provider lifetime
```

The process starts in its existing task workspace. `AGENT_HOME` points to the
registered writable agent copy. Adapter `HOME` and `CODEX_HOME` keep their
existing meanings and are not personal-file storage. Local copies are outside
the task workspace. Remote providers currently confine file sync to their
workspace: their independent agent copy therefore lives under the excluded
`.paperclip-runtime/agent-files/<agent>/<run>/` area. It is not included in task
workspace sync, Git staging, or task deliverables.

Sandbox transfer scratch lives separately under
`.paperclip-runtime/paperclip-runner/agent-file-transfers/<agent>/<run>/`.
Workspace-staging transfer scratch stays outside `AGENT_HOME`, including
recovery after controller restart. Remote warm Codex checkpoints may temporarily
stage changed-file payloads under `AGENT_HOME/.paperclip-runtime/checkpoint-*`;
these are checkpoint scratch, not managed personal files. Cleanup removes
only the original materialization's agent directory and transfer scratch
through its owned lease. A later warm turn keeps that original materialization
identity; it does not grant collection or cleanup of another run's files.

Claude CLI runs keep the working-copy location in each run's prompt, separate
from the cached system instructions. A new copy path alone does not reset the
task session. Each turn names the current copy for relative file references;
instruction or enabled skill content changes still invalidate the prompt bundle.
Sessions saved with the older path-bearing bundle start fresh once after upgrade.

Regular files (including binary bytes) and directories are supported, up to
100,000 entries (files and folders), 256 MiB per file and 2 GiB total. Symlinks,
hardlinks, and special
files are rejected, rather than followed or silently skipped. The instruction
entry remains valid UTF-8, at most 1 MiB, and cannot be deleted. The editor edits
text up to 1 MiB and offers downloads for binary or larger files. The reserved
`.paperclip-runtime` directory and the compatibility-only virtual file
`promptTemplate.legacy.md` are not user storage. Task cache and Git ignore
exclusions do not apply to this directory.

These storage limits are separate from the 1 MiB instruction/editor limit. Large
files are hashed and downloaded as streams; listings bound concurrent reads,
and only editor-sized text is buffered. Storage counts uncompressed file bytes,
not allocated disk
blocks. These are sync validation limits, not live filesystem quotas: an agent
can write beyond them while running. Storage limits never pause an agent, fail
a provider run, or block future task admission. A folder at or above a limit
produces a warning on each run until enough files have been removed or shrunk.
Existing saved files are restored even when already over quota, so the agent
can continue working and clean them up with ordinary filesystem tools. Unsafe
paths and links still fail validation; bypassing a storage quota does not
bypass those checks.

An API save above a storage limit returns 422 without changing the saved files.
If a stopped run exceeds a storage limit, none of its agent-folder changes are
saved. The run shows a nonblocking storage warning and its save receipt reports
`AGENT_FILES_LIMIT_EXCEEDED` with the specific limit
and, for an oversized file, its path. The previous saved folder is used on the
next run. The temporary run copy is discarded, including on a limit failure;
there is no retained recovery archive or partial-save option. Transient sync
failures get up to three attempts at the stop boundary before cleanup and an
explicit failure receipt. With local storage, individual file writes are atomic, but an I/O failure
partway through a sync can leave some files updated; a failed receipt does not
claim whole-folder success. With shared storage, the Postgres manifest commits
the whole tree atomically; an upload or transaction failure leaves the previous
head authoritative and invalidates the uncommitted local projection.

Sync failures are diagnostics for the affected run, not errors on the current
files in the Instructions Editor. Historical failures remain in the run log;
the run detail also shows warnings from its save receipt. The editor only shows
preserved instruction-only candidates that may need review, alongside errors
from the current browser edit. Later successful saves do not erase run history.

Initial restoration copies the canonical folder once. Warm native Codex turns
reuse that working directory. Checkpoints enumerate file metadata, hash files
whose identity/size/mode/mtime/ctime changed, and temporarily copy and transfer
only changed file contents. Deletions and empty directories travel as manifest
entries. An unchanged image is neither rehashed nor recopied after its first
checkpoint. A modified file is transferred in full; this is a file-level delta,
not block-level deduplication. Canonical hash caches and manifests contain no
file contents. Temporary checkpoint payloads are removed after application.
The operator still provisions storage for the canonical folders, active working
copies and changed-file payloads; these are not aggregate disk quotas.

Other providers use full-directory collection after verified retirement. A
successful warm ACP turn can retain its unchanged copy with the still-running
provider; restart recovery preserves files until retirement is proven.

<a name="source-doc-agent-files--run-lifecycle"></a>

#### Run lifecycle

1. Under the agent lock, restore current files into a private run copy and save
   a baseline of paths, kinds, modes, and hashes. This is sync metadata, not a
   revision history.
2. Stage the copy through the existing workspace transport. Point `AGENT_HOME`
   and instruction guidance at that registered root.
3. For warm native Codex, capture a manifest and changed-file payload at each
   terminal turn boundary before admitting another turn. Check file metadata
   before and after streaming and hash the captured payload independently on
   the host. Retry an unstable checkpoint up to three times; if it cannot be
   validated, close the owned provider and perform the stopped collector. Other
   execution paths retain their stopped-provider collection boundary.

   File preparation uses the same admitted lifecycle policy as native execution.
   An inherited environment policy can use the agent's warm default. For a new
   admission, an explicit per-turn environment policy still wins. A persisted
   admission keeps its pinned policy. A policy change does not mark an old
   pending copy saved or grant access to a stopped or replaced lease.
4. Recheck the responsible user's current authorization. Under the same agent
   lock used by editor writes, apply only files changed or deleted relative to
   the last acknowledged baseline. For a competing edit or deletion of the same
   file, the last synchronization to acquire the lock wins. Unchanged files do
   not overwrite another run's changes; newly added unrelated files survive.
5. Record the save receipt and advance the baseline only after application. A
   warm session keeps its directory and hands ownership to the next run using
   a controller-owned marker. Old callbacks cannot collect or remove the next
   owner's files. On session retirement, collect any later writes and remove
   the private directory. No per-run file versions or conflict copies accumulate.

These are validated **per-file checkpoints**, not an atomic snapshot of arbitrary
background writers across an entire directory. Writes after a checkpoint remain
pending until the next checkpoint or verified session retirement. A save receipt
acknowledges only the captured bytes. Lost remote bytes or missing stop proof
cannot become a successful save.

Warm reuse requires the actual live session, the same remote environment and
provider lease, and unchanged canonical files since its last checkpoint. An
editor or another task changing canonical files retires that session before a
fresh copy is restored. A directory-path mismatch also forces retirement. Only
the loaded instruction entry participates in the runtime instruction digest;
ordinary memory/image edits do not change it. Changes to loaded instructions,
policy, credentials or provider configuration may still replace the process.
Relative supporting files are read from `AGENT_HOME`, not the read-only prompt
snapshot. External instruction bundles remain read-only and use their existing
lifecycle.

For warm ACP providers, unchanged whole-directory retention uses the following
additional ownership and lease fences:

A successful warm turn may retain its complete, unchanged materialized directory
and the exact `AGENT_HOME` root with the same provider process. A bounded read-only
probe must verify the full baseline and root identity without unsafe paths or
concurrent changes. Local hashing runs in an isolated child; remote observation
runs at the registered remote root. A failed or uncertain probe requires stopped
collection. The next authorized run claims that same materialization within the
company, agent, workspace, environment and configuration scope. Projectless runs
use the stable workspace descriptor (cwd, repository URL/ref and branch), rather
than the per-run workspace placeholder. A remote handoff verifies both DB leases
belong to the same company, environment and provider allocation, then binds the
successor run's active lease and collector without re-uploading the host mirror.
Heartbeat explicitly permits a collection-only successor handoff before checking
warm reuse. A changed or uncertain directory records durable `retirementRequired`;
that receipt cannot authorize reuse. The successor capability is installed only
after the ownership transaction commits. Configuration changes and abandoned
preparation then stop the provider and collect through that current capability,
never an expired prior lease. Ordinary adoption remains unchanged-only. Failed
authorization or lease validation retires the prior owner without borrowing an
unverified successor; if its lease is unusable, the bytes remain pending.
Before initial admission, the remote transfer's two empty scratch directories are
removed with exact-path, identity-checked `rmdir` operations. Any content, link or
uncertain identity fails preparation; the complete probe never excludes them.
An exact recorded lease that is missing or no longer matches the run/environment
blocks retrieval as well as deletion. Legacy receipts without a lease ID require
exactly one company/run/environment lease, including when a transport is still
cached. Missing or ambiguous ownership preserves pending files without remote
commands. No SSH exception bypasses this fence, and no-ID receipts grant no warm
adoption authority.
The original materialization root remains unchanged. The prior run
loses collection authority; stale cleanup cannot remove the current owner's root.

Edits, additions, removals or changed configuration retire the owner before
collection and fresh preparation. A configuration or copy change found at the
final dispatch fence fails that run after retirement; it does not replay the
request automatically. Idle expiry, restart and abandoned preparation also retire
before collection. Immediate collection retries have a fixed call budget and must
advance; a deferred ownership state ends the callback without inventing attempts.
A failed close leaves an unstopped pending receipt through generic run cleanup.
Later owner retirement or independent current-run stop proof can still collect it;
a prior run's stop proof cannot authorize collection. The whole-directory contract
closes the provider process,
including child processes, to establish this safe collection boundary. It
preserves the provider's resumable conversation. Only the loaded instruction entry
participates in the new runtime instruction digest; adding or editing another file does not change
that digest. Relative supporting files are read from `AGENT_HOME`, not from the
read-only prompt snapshot.

The editor supplies the hash of the file it read. A stale browser save returns
409 and retains the user's unsaved draft. Run synchronization itself uses
per-file last-sync-wins: a later run can overwrite a saved browser edit to the
same file. There is no text merge or historical copy to recover the overwritten
version. Ordinary task files continue using their existing workspace contract.

<a name="source-doc-agent-files--upgrade-and-recovery"></a>

#### Upgrade and recovery

Migration 0287 creates the preview tables idempotently after master’s 0285/0286.
Existing preview receipts, rows, constraints, and pending captures are retained.
On first use, while holding
the agent row lock, import any deployed revision heads into the existing managed
directory once. A controller-owned marker outside agent files prevents any
later replay of those heads. Existing revision rows remain readable for recovery;
new saves never append to them. Old UUID-based clients receive content tokens
and can still submit their previously recorded revision IDs, which are checked
against the corresponding bytes before a write.

Working-copy receipts and native runtime inputs record the new file contract.
A restored native session with no contract field keeps the old instruction-only
copy shape, prompt digest, paths, and collector. Its writes use the compatibility
bridge into current files, with the original baseline fence. Existing pending
legacy candidates remain resolvable. Neither old task workspaces nor arbitrary
external instruction roots are imported as agent directories.

Stock-agent and plugin resets update their declared files while retaining unrelated
personal files and formerly configured entries. Automatic stock upgrades first
record baseline hashes in the existing resource binding, then apply and finalize
under the agent lock. A failed file write or database commit retries against
those hashes and already-applied bytes. Removed, unchanged stock files are
removed; intervening personal edits stop the retry. This pending operation
metadata is cleared on success and does not retain file revisions.

External bundles retain their existing behavior. Their migration to managed
storage is an explicit configuration action. Historical task cwd, provider-home,
checkpoint, and workspace restoration formats are not rewritten.

Backups must include the persistent instance filesystem as well as the database.
New current-file bytes are not database revision rows. Old instruction-only
candidates are retained solely for upgrade compatibility.

Crash recovery can collect a stopped working copy without starting a model.
Cleanup does not wait for a directory lock before process-stop proof exists, or
after the copy is superseded or cleanup is complete. An unavailable copy keeps
its failed-save receipt. Recovery can later clean an unavailable remote copy
after destruction of its exact lease and executes no remote command. An
unavailable local copy can still contain uncollected edits; this cleanup path
preserves those bytes even if local stop proof arrives later.
Deferred cleanup retries after a
delay so one blocked copy does not prevent other copies from being cleaned.
If releasing a run's instruction copy fails, the run records a cleanup warning
and leaves the durable copy for the recovery sweep. Cleanup does not replace the
provider's result, discard usage accounting, or prevent environment lease release.
It does not claim that unsaved agent-file changes were saved; collection failures
keep their separate failed-save receipts. A run attempts failed cleanup only once
before handing it to recovery, rather than repeating the lock wait in teardown.
Re-preparing an existing run uses the same lock as cleanup and rechecks its
receipt under that lock. Preparing a new run keeps its separate admission path.
Missing stop proof or lost remote bytes produce a visible diagnostic, never a
save receipt. An interrupted apply can replay its changed files with the same
last-sync-wins rule. Cleanup resumes for terminal runs; no copy is retained as
an archive after cleanup succeeds.

An unchanged-turn observation is neither a save nor proof that a provider stopped.
If retirement fails, the controller records unresolved ownership and preserves
the materialized root. A crash after ownership transfer can leave the new run
without independently recorded stop proof; terminal run status or the old run's
alias is not enough to collect that root. Recovery leaves it preserved until the
required proof is available. Exact destruction of the current owner's remote
allocation permits an explicit unavailable/no-save outcome and owned local
cleanup. A stopped-but-retained allocation instead stays pending with its files
preserved. The current remote execute API may restart a stopped sandbox even
when it bypasses a persistent session, so recovery cannot use it for retrieval
or deletion. Safe retrieval from a stopped allocation remains a transport gap;
live owner retirement still collects before the environment stops. No save is
claimed for the pending case, and stale prior-run leases cannot authorize cleanup.

<a name="source-doc-agent-files--verification"></a>

#### Verification

`agent-directory-working-copies.test.ts` exercises nested/binary files, directory
isolation, last-sync-wins edits and deletions, terminal cleanup, link rejection, old-head
adoption, stable prompt digests, warm ownership transfer, concurrent stale claims,
and stop-proved recovery. `agent-directory-probe.test.ts` covers stable snapshots,
unsafe paths, mutation races and bounded child failures; composed native executor
tests cover retained roots and retirement before collection. The legacy
working-copy and native-tool suites exercise compatibility. Workspace merge tests exercise preflight and
interrupted replay.

The explicit Product E2E `instruction-persistence` suite creates a file through
the browser editor, runs an agent that changes instructions and supporting files,
checks exact binary bytes via the public download route, restarts the server,
and asks a fresh task to prove restored contents using an independent nonce. A
third task edits its entry while the browser saves that same file; the later
run sync wins while a separate browser-created file survives, with no conflict
candidate or manual resolution. Three more tasks save a sparse file at its
256 MiB boundary, exceed that boundary with a nonfatal save rejection, then
remove it and save a new small file. All tasks must succeed, with warnings
visible in run details while full and cleared after cleanup.
Run results, including unavailable credentials, must be reported separately from
unit or matcher results; a passing matcher does not prove a live run.
<a name="source-doc-agent-files--explicit-migration-and-object-cleanup"></a>

##### Explicit migration and object cleanup

Run `server/src/maintenance/agent-files.ts` with the instance's database,
storage, secrets and original `PAPERCLIP_HOME`. The default migration phase is
read-only. Set `PAPERCLIP_DURABLE_AGENT_FILES=true` before applying on the original
host. Migration uses the same agent row lock as file edits and admission:

```sh
pnpm exec tsx server/src/maintenance/agent-files.ts --phase=migration
pnpm exec tsx server/src/maintenance/agent-files.ts --phase=migration --apply
```

The production runtime build includes the same command without a TypeScript
loader: `node server/dist-runtime/agent-files.mjs`. Its read-only
`--phase=eligibility` validates the ephemeral configuration and checks all durable
data prerequisites. A failing eligibility or applied migration page exits nonzero.
Eligibility is a point-in-time check; keep writers stopped through volume removal.

Follow each returned `next` cursor with `--after=<cursor>`. All pages must report
`pageReady: true` before removing the volume. A missing legacy directory, external
instructions, active execution without a durable head, or an unsettled private
local working copy prevents first adoption. An existing durable head needs no
local rewrite while its agent is active. Migration keeps copy recovery states
and retained provider references. The live eligibility gate separately refuses
unsettled local instruction copies, even after canonical agent files are durable.
This migrates agent files only; other storage families have their own eligibility
checks. Keep the original volume until the deployment migration is qualified.

Object cleanup is an explicit bounded command, with dry-run as the default:

```sh
pnpm exec tsx server/src/maintenance/agent-files.ts --phase=objects --company=<uuid> --agent=<uuid>
```

Add `--apply` to delete eligible objects, and follow `next` with `--after` until
it is null. Objects younger than 30 days, current-head references, and every
object belonging to an agent without a committed head are retained. The latter
protects interrupted one-time imports. Deleted-agent objects become eligible
after the same grace. Deletion checks the current head under the agent lock and
removes all versions. There is no automatic idle scan; operators own scheduling
this maintenance during the bounded rollout.


<a name="source-doc-agent-files--existing-volume-cloud-enrollment"></a>

##### Existing-volume Cloud enrollment

The runtime bundle also contains `node server/dist-runtime/ephemeral-migration.mjs`.
Cloud starts this dedicated process on the original volume after confirming that
all application deployments have stopped. It never starts app routes, queues or
agent execution. Set `PAPERCLIP_EPHEMERAL_MIGRATION=true`, a UUID attempt ID in
`PAPERCLIP_EPHEMERAL_MIGRATION_ID`, and a fresh 32-byte base64url token in
`PAPERCLIP_EPHEMERAL_MIGRATION_TOKEN`. Use the original home and instance ID,
external database, shared S3 configuration and existing stable secrets. Durable
agent files and shared UI assets must be enabled; ephemeral-server mode stays
false until adoption completes.

The process uses the existing agent-file, run-evidence and skill maintenance
owners, follows all pages, verifies stored agent bytes and skill versions, and
checks whole-database eligibility. The trace owner expires all due retention
pages before the final check. Active execution, unresolved local working copies,
missing local bytes, local workspaces and external instructions block enrollment. Those conditions must be
resolved by their owning migration paths before detaching the volume.

`GET /health` is a public maintenance liveness check. `GET /status` and
`POST /export` require the attempt token as Bearer authorization. Status includes
only the attempt, stamped Core commit, phase, counts and safe error code. Export
is available only after all checks succeed; it also returns the original decision
signing key for transfer into the stack vault. The process never generates a
replacement key. Every response disables caching. Never log or retain the export
body outside the vault. A 25-minute deadline blocks export even after migration
has succeeded; SIGTERM stops the
process, with a ten-second exit deadline.

Cloud must verify the attempt and image commit, preserve the exact key, and
confirm this process is stopped before detaching the volume and starting the
normal ephemeral server. Keep tenant routing closed throughout this one-time
maintenance. Retain the old volume for recovery evidence; it must not become
writable authority again after shared state advances.

The opt-in `ephemeral-migration.test.ts` uses disposable PostgreSQL and an
S3-compatible endpoint. Set `PAPERCLIP_TEST_POSTGRES_ADMIN_URL`,
`PAPERCLIP_TEST_S3_ENDPOINT` and normal AWS credentials to run it. It verifies
multi-page adoption, filesystem destruction, fresh reads, corrupt object rejection,
and missing-byte/active-execution refusals. The default suite does not contact
external storage.

---

<a name="source-doc-agent-instruction-revisions"></a>

## Legacy instruction revision compatibility

来源 `doc/agent-instruction-revisions.md`

<a name="source-doc-agent-instruction-revisions--legacy-instruction-revision-compatibility"></a>

### Legacy instruction revision compatibility

The revision-based design in the first version of PR #14325 has been superseded
by [persistent agent files](#source-doc-agent-files). Current managed files are authoritative;
new edits do not create revision or head rows.

Published migrations 0285 and 0286 and existing revision records are retained so
preview installations and saved sessions can upgrade safely. Old heads are
adopted once. Legacy collectors and UUID-based APIs compare their baseline bytes
against current files before writing. Read-only history and restore endpoints
remain for pre-upgrade records; they are not advertised as new agent capabilities
or shown as a history feature in the current file editor.

See the current document for directory layout, synchronization, conflicts,
authorization, recovery, and verification.

---

<a name="source-doc-agent-interaction-permissions"></a>

## Individual agent interaction permissions

来源 `doc/agent-interaction-permissions.md`

<a name="source-doc-agent-interaction-permissions--individual-agent-interaction-permissions"></a>

### Individual agent interaction permissions

Interaction permissions are optional restrictions on actions between agents.
They are independent of low-trust presets and principal permission grants. They
have no UI or bundled preset; a human permission manager configures individual
agents through the CLI or API.

Every setting defaults to unrestricted when absent. Existing agents are not
rewritten, new agents do not persist default values, and no migration or grant
backfill is required. An explicit `true` removes this restriction only: company
boundaries, visibility, trust, responsible-user authority, grants, approvals,
checkout and execution rules still apply.

<a name="source-doc-agent-interaction-permissions--settings"></a>

#### Settings

| Operation | Outgoing setting | Incoming setting |
| --- | --- | --- |
| Assign/delegate work to an agent | `canAssignTasksToAgents` | `canReceiveAssignmentsFromAgents` |
| Assign work to a human | `canAssignTasksToHumans` | Existing human authorization |
| Mention another agent | `canMentionAgents` | `canReceiveMentionsFromAgents` |
| Comment on another task | `canCommentOnOtherTasks` | `canReceiveCommentsFromAgents` |
| Edit another task | `canEditOtherTasks` | `canReceiveTaskEditsFromAgents` |
| Configure another agent | `canConfigureOtherAgents` | `canReceiveConfigurationChangesFromAgents` |

An operation must pass both applicable sides. An explicit `false` is not
overridden by a CEO role, manager relationship, assignment grant, parent-report
exception, or the human responsible for the acting agent's run. Authenticated
human actions retain their ordinary authorization without these agent-only
restrictions.

An ordinary task is owned by its current agent assignee; an agent's own
conversation belongs to its canonical conversation agent. Human-assigned and
unassigned tasks are other tasks for outgoing comments and edits. Creating a
task, owning its parent, or formerly being its assignee does not establish current
ownership. Self-interactions retain existing authorization.

Assignments to a new agent check the sender and destination. Reassigning,
unassigning, or claiming an existing task also checks edits against its current
owner. Initial content on a newly assigned task is part of assignment; it does
not require permission to edit that agent's existing tasks. Creating or moving
a child under someone else's task checks the affected parent.

Comments and task messages share the comment controls. Mentions are checked
separately, so a permitted comment can still be denied for mentioning a protected
agent. A denial rejects the entire operation. Structured Paperclip agent links
are mentions; an ordinary name in prose is not. Allowed mentions retain their
existing context-link behavior and do not start execution or forward messages.
New or changed mention-bearing text is checked; unrelated edits do not rescan
untouched history. Delegated reports have no automatic exception.

Task edits include instructions, status, assignment, hierarchy, dependencies,
execution policy, documents, attachments, work products, and feedback results.
Compound operations must pass every applicable control. Posting a comment does
not require edit permission solely because the server updates bookkeeping.

Configuration controls cover peer instructions, settings, runtime configuration,
skill/tool assignments, and restores. Shared company resources retain their
existing permissions; changing a shared skill is not treated as editing every
agent that uses it. Initial hiring remains governed by hiring authorization.

<a name="source-doc-agent-interaction-permissions--cli-and-api"></a>

#### CLI and API

Use a board-authenticated CLI context whose human has `users:manage_permissions`.
Read access follows agent configuration read authorization. Agents, including
CEOs, cannot change these restrictions.

```sh
paperclipai agent interaction-permissions <agent-id>

paperclipai agent interaction-permissions:update <agent-id> \
  --payload-json '{"canReceiveCommentsFromAgents":false}'

paperclipai agent interaction-permissions:update <agent-id> \
  --payload-json '{"canReceiveCommentsFromAgents":null}'
```

The last command removes that override. Omitted keys are preserved; `null`
restores the default. Human-readable output identifies explicit versus default
values. Both commands support `--json`.

The underlying endpoints are `GET /api/agents/:id/interaction-permissions` and
`PATCH /api/agents/:id/interaction-permissions`. PATCH accepts a nonempty partial map
of the setting names to booleans or `null`. Unknown keys and malformed values
are rejected. Responses contain `agentId`, `companyId`, sparse `overrides`, and
the resolved `effective` map. Effective values describe this restriction layer,
not the outcome of every other authorization rule.

For an agent that should accept only human-directed interactions, explicitly
set all five incoming controls to false:

```sh
paperclipai agent interaction-permissions:update <agent-id> --payload-json '{
  "canReceiveAssignmentsFromAgents": false,
  "canReceiveMentionsFromAgents": false,
  "canReceiveCommentsFromAgents": false,
  "canReceiveTaskEditsFromAgents": false,
  "canReceiveConfigurationChangesFromAgents": false
}'
```

This is a configuration example, not a stored preset. Outgoing controls remain
independent and can be set individually.

<a name="source-doc-agent-interaction-permissions--persistence-and-changes-in-flight"></a>

#### Persistence and changes in flight

Only the dedicated endpoint changes `agents.permissions.interactions`. It merges
under the agent row lock and records the before/after audit in the same
transaction. Saving does not start work, retry a task, reactivate membership, or
alter unrelated grants. Pending hires cannot be changed before approval.

Other permission/configuration saves preserve the subtree, including when an
older client omits it. Attempts to change it through those APIs are rejected.
Restores cannot revive older interaction permissions. Company package exports
omit this instance's restrictions with a warning; configure the imported agent
explicitly after creation rather than copying another agent's authority.

Current restrictions are checked before pending execution and input delivery,
including queued steering. Coalesced input retains per-item origin, so a human
message does not authorize an otherwise prohibited agent message. Refused
delivery retains an inspectable permanent policy outcome instead of retrying
indefinitely. Removing the restriction later does not automatically replay the
refused delivery.

A refused child-completion report does not undo the child's completed work.
The report keeps a terminal refusal receipt. Dependency completion can still
notify the parent with a system event that contains no agent-authored report.

Permission changes do not delete saved comments, rewrite assignments, terminate
running work, or sanitize historical context. Subsequent actions from running
agents use current permissions. Older queue records use existing source
provenance when available; explicitly restricted work with insufficient
provenance cannot be assumed to be human-authorized.

Deploy compatible servers and workers before configuring restrictions. An older
binary cannot enforce these controls. No existing agent is configured during
deployment. These are addressed-action controls, not filesystem/network
isolation or a new read-access boundary: agents can still read otherwise
accessible history, shared files, skills, and external content.

Direct connection installs, profile bindings, and gateways that target an agent are configuration changes. Shared connection/profile changes and connection reads keep their existing authorization checks without treating every consumer as a configuration recipient. Mutation services recheck direct targets under ordered agent locks, independently of the shared-resource authorization check.

Plugin tool invocations retain the host-issued originating agent and run through host calls and queued delivery. A worker cannot replace that identity with a user or system label. Background plugin work without an originating agent retains its existing authority.

---

<a name="source-doc-agent-observability"></a>

## Company agent observability

来源 `doc/agent-observability.md`

<a name="source-doc-agent-observability--company-agent-observability"></a>

### Company agent observability

Company Settings → General → Agent observability configures one company-owned
OTLP destination for Paperclip-managed Codex, Claude Code and native OpenCode executions. Export
is disabled by default. Choose Braintrust (US) or a custom HTTP(S) OTLP base URL;
use your own collector when you need fan-out. Braintrust EU and self-hosted
installations can use Custom OTLP with their required routing/authentication
headers. The receiver must be reachable from every execution environment;
`localhost` refers to the execution host, including a remote sandbox.

This is separate from Paperclip's first-party Telemetry and its content-free
[infrastructure tracing](observability.md). Configuring it does not change either data path.

<a name="source-doc-agent-observability--capture-and-supported-runtimes"></a>

#### Capture and supported runtimes

The qualified versions are Codex 0.177.4 and Claude Code through ACP bridge
0.73.0 with Agent SDK 0.3.328. Both logs and traces use HTTP/protobuf. Prompts,
assistant responses and tool content default on. Additional tool details are a
Claude Code and native OpenCode control; Codex has no equivalent switch. Codex requests up to 64 KiB
of tool output (or zero when disabled); native event availability, truncation
and response caps still apply. Claude Code applies its own native limits.
Metrics, raw API bodies and Codex Guardian assessments are disabled.

Native OpenCode 1.18.34 uses a runner-owned HTTP/JSON exporter. Each completed,
failed or cancelled turn produces a trace with Paperclip company, agent, run and
turn IDs. Authenticated Paperclip tool dispatch outcomes, native tool outcomes and
message-level token/cost receipts are child spans;
repeated usage updates replace the same message receipt. Missing prices remain
unknown. This projection excludes hidden reasoning, raw provider payloads and
system instructions. Prompt, response, tool-detail and tool-content switches
apply before export. Content is bounded to 8 KiB per field and 64 tools plus 64
usage records per turn; truncation is marked. With both tool-detail and tool-content
capture enabled, Paperclip tool spans include `braintrust.input` diagnostics
(`paperclip.opencode.tool-diagnostics.v1`): the upstream `tools/call` method,
argument JSON type and types for a fixed list of envelope fields. These are
shape diagnostics, not a copy of the arguments. Arbitrary field names, argument
values, nested payloads and full model request bodies are not captured.
The exporter can retain a confirmed review receipt at the tool limit using the
original dispatch timestamps. If the start time is unavailable, the turn carries
`paperclip.tool.untimed_receipt` and, with tool content enabled,
`paperclip.tool.untimed_receipt.output`. This receipt has no tool duration.
Authenticated schema rejections also produce failed tool spans without invoking
the controller handler. Conflicting request IDs produce separate failed items,
so a rejection cannot overwrite a previous dispatch outcome.
Paperclip tool spans use authenticated dispatch IDs and the name `tool <name>`.
Provider SSE records for those declared tools use `opencode tool <name>` and
remain available when failure occurs before dispatch, such as an oversized
request. These are separate observations, not correlated calls. The
`paperclip.tool.source` attribute distinguishes dispatch and provider records.
Tool spans stopped during a turn carry `paperclip.tool.outcome=cancelled` and
OTLP status UNSET. This includes a controller stop reply and its provider echo,
an explicit provider cancellation, and tool spans still open when the turn
is cancelled. OpenCode echoes an internal receipt in tool metadata to match
concurrent calls without inspecting their output. The receipt stays out of the
trace export. Braintrust can filter these spans with
`metadata."paperclip.tool.outcome" = 'cancelled'`. Tool failures still use OTLP
ERROR. Cancellation remains visible with tool details enabled and tool content
disabled.
Native tools retain their provider spans without submitted-argument diagnostics. OpenCode's performance-only OTLP sink stays separate.

For known native task envelopes, OpenCode selects the task identifier, title and
prompt before the 8 KiB limit. A valid leading fresh-session handoff packet is
omitted from this excerpt so earlier history cannot hide the current request.
Continuation excerpts put pending user messages before recovery guidance.
Plain text and unknown envelope formats retain their existing text projection.
History omission also sets the turn's truncation flag; the flag can also mean a
text or row limit was reached.

When prompt capture is enabled, `paperclip.observability.input.events` gives a
relative URL on the originating Paperclip instance:
`/api/heartbeat-runs/<run-id>/events`. Sign in to that instance, read pages using
`afterSeq` and `limit`, and find the `turn.submitted` event for the trace's
`paperclip.turn.id`. Its `payload.prpEvent.payload.text` holds the retained
submission, including history, subject to existing redaction and retention.
The URL does not grant access. Run telemetry permission, company membership and
task privacy checks still apply. The reference is absent when prompt capture is
disabled. Tool argument values remain excluded from company traces.

The exporter sends once at turn completion with a three-second deadline, at most
four requests in flight and no idle polling or persistent queue. Closing drains
pending requests and marks an unfinished turn failed. Export failures emit a
sanitized diagnostic and do not change task outcomes. Abrupt process termination
can lose an unexported turn. Recovered in-flight turns without a new submission
are not replayed just to produce an observability record.

The native runner and legacy local adapters receive transient launch material.
Native Codex writes a private managed config.toml; legacy exec uses a unique
invocation profile, preserving a selected source profile. Its profile injection
requires the qualified executable version. Codex ACPX writes its isolated home.
The legacy ACPX adapter keeps export configuration in a private home per agent
and settings compatibility key, and shares conversation files with its stable managed home;
export changes do not change its logical conversation fingerprint.
Codex receives authentication through `OTEL_EXPORTER_OTLP_LOGS_HEADERS` and
`OTEL_EXPORTER_OTLP_TRACES_HEADERS` in its process environment. Its managed
configuration and invocation profiles contain empty header maps, so exporting
does not save the ingestion credential in those files. The bundled Rust OTLP
exporter percent-decodes environment header values; launch material encodes
them once to preserve literal percent sequences. Credentials remain literal
values in the company secret; config-file environment interpolation is not used.
A caller-owned/preconfigured Codex home cannot be automatically configured in
this version: its files remain untouched and execution emits a diagnostic.
Legacy OpenCode, other harnesses, personal Codex desktop sessions and hosted claude_managed are
outside this feature.

<a name="source-doc-agent-observability--changes-and-process-lifetime"></a>

#### Changes and process lifetime

Paperclip reads settings once when an execution begins preparation. That
snapshot governs instruction reservation, compatibility and launch. Already
preparing or running work retains its configuration. A changed settings
revision or resolved credential version retires an idle incompatible warm
process using existing ownership checks. Conversation compatibility is
separate, so a safe replacement can resume the saved conversation. Recovery
never replays an uncertain turn merely to apply new export settings.

Missing, disabled, invalid or unavailable configuration runs without company
export and reports a sanitized availability diagnostic where relevant. Native
export rejection/timeouts do not determine task success; exporter deadlines
are three seconds. OpenCode starts its bounded asynchronous request when the terminal event is
observed; event delivery and task settlement do not wait for the receiver.

<a name="source-doc-agent-observability--credentials-and-access"></a>

#### Credentials and access

Only board users with Manage connections permission can read or change this
configuration. Agents cannot retrieve it through the settings API. The destination stores no credential
values. Authentication headers live in one encrypted Paperclip-managed company
secret, bound to the system consumer company-observability. Updates rotate that
secret; removal uses the secret service to retire it. Braintrust project
routing is derived from the current project ID, independently of the API key.

Reads return configured status and header names. Blank existing custom header
values retain the saved secret at the same HTTP origin; a change of scheme, host,
or port requires every retained header value to be entered again. New/renamed headers require values. Removing a
row removes that header. API-key replacement is explicit, and Cancel clears
entered secrets. Revisions prevent another administrator's edit being silently
overwritten. Credential values are excluded from task environment manifests,
run/config snapshots, argv, activity records, recovery configuration and query
cache data. OpenCode keeps exporter credentials in the runner wrapper and excludes them
from its child environment and config. Codex and Claude Code receive headers through their
process environment, which their tools can inherit or inspect.
This feature does not isolate export credentials from agent code. Use a credential
limited to telemetry ingestion for the selected destination; do not supply a broad
organization administration key. A user-operated collector can hold upstream
credentials when a deployment requires a separate trust boundary.

<a name="source-doc-agent-observability--connection-tests"></a>

#### Connection tests

Saving never contacts the destination. Test saved settings sends one synthetic
root span and a correlated log with a unique marker from the control plane,
even when agent export is disabled. The receiver receives no production task
content. Both requests share a ten-second deadline, cannot redirect, and use
the deployment's guarded HTTP policy with DNS pinning and response-size limits.
Receipts contain sanitized HTTP/signal results and no receiver body text.
A receipt is retained only for the revision that was tested.

“Test payload accepted” means the server's synthetic payload was accepted. It
does not prove agent export, remote network reachability, downstream indexing,
or that a provider UI rendered the records. Harness exporters use their own
network clients under the execution environment's policy; the server's DNS
pinning applies only to the explicit control-plane test. Verify real tasks and
the destination's records before relying on a deployment.

<a name="source-doc-agent-observability--verification"></a>

#### Verification

The focused suites cover schema bounds, concurrent saves, secret/header
lifecycle, authorization, protobuf transport and rejection, private-network
policy, timeout, revision fencing, environment projections, private native
configuration, warm compatibility, and UI conflict/company-switch behavior.
Storybook IDs agent-observability-01-settings, agent-observability-02-states and
agent-observability-03-journey use fake credentials and production components.
Real local/remote native export evidence must be reported separately from
these automated and synthetic checks.

---

<a name="source-doc-agent-personas"></a>

## Agent personas

来源 `doc/agent-personas.md`

<a name="source-doc-agent-personas--agent-personas"></a>

### Agent personas

Agents have a persisted visual identity independent of prompts and runtime
configuration: `{ schemaVersion: 1, characterVersion: "cap-v1", paletteId }`.
The cap-v1 library contains 17 permanent palettes and a presentation-only gray
Muted dream palette. The character itself is one ClipLab studio export —
`ui/src/assets/cliplab/onboarding.character.json` (end cap, custom idle,
sleepy-to-wake) — mirrored into the shared package as
`packages/shared/src/cliplab/character.ts` by
`node scripts/sync-cliplab-character.mjs` (`--check` detects drift); every
palette recolours its body. The onboarding hero and every avatar are the same
character on the same engine (ClipLab v0.2.0, see PROVENANCE.md). New agents get one random assignment; existing rows are
backfilled with the same ID-based mapping used by legacy clients. Duplicating
an agent generates another assignment. Export/import preserves it.

<a name="source-doc-agent-personas--rendering-and-urls"></a>

#### Rendering and URLs

`GET /api/agent-avatars/cap-v1/bubblegum-sky/rest.png?size=24&scale=2`

The endpoint is public preset artwork, contains no agent/company identifiers,
and works without the UI. `Agent.avatarUrl` is the 512px resting portrait URL.
Resolve relative URLs against the instance base URL for integrations.

Supported logical sizes: 16, 20, 24, 32, 40, 48, 64, 96, 128, 256, 512.
Density is 1 or 2. Poses: rest, idle, listening, thinking, working, success,
confused, sleepy, loading. Other inputs receive 400. Display size controls
face detail separately from raster dimensions: 24px at 2× remains eyes-only.

A cold request samples ClipLab's deterministic scene, exports SVG using the
same geometry and face code as the live renderer, and rasterizes it with sharp
in a worker thread. No Chromium, GPU, pre-rendering command, or per-agent asset
row is required. Two workers serve a bounded queue, coalesce identical requests
within the process, time out failed rendering, and stop after an idle interval.

The configured local-disk/S3 provider stores results in
`generated-agent-avatars/<version>/<palette>/<pose>-<size>-<scale>.png`.
This preset-only cache intentionally uses the storage provider directly;
company asset APIs retain their existing authorization boundary. Cache data
can be removed and regenerates on demand. Independent replicas can render the
same key safely; successful writes are complete objects. ETags hash PNG bytes.
A small `.png.json` sidecar stores the content digest and length; it is published
after the complete PNG. Warm requests stream stored PNG bytes without re-rendering
or buffering the image in the API process. Responses are immutable for one year.
Cold renders are limited per client IP (32 outstanding keys and 256 new keys
per minute per process); excess misses return 429 with Retry-After and no-store.
Warm cache hits and requests joining the same in-flight key bypass admission.
The route uses Express trust-proxy configuration, never an untrusted forwarded header. Render/storage failures return 503 with
Retry-After and no-store rather than caching a broken image.

cap-v1 is frozen: change the version when changing palette values, poses,
rendering, or dependencies in a way that changes pixels. Keep old versions
available. The SVG exporter approximates 3D gradients with a planar gradient;
front-facing identity portraits minimize the difference from WebGL.

<a name="source-doc-agent-personas--components"></a>

#### Components

- `AgentAvatar`: image only; pass the agent record or appearance and a semantic
  size. A preset loads lazily the first time. Once it loads, other instances
  of the same variant can display it immediately from the browser cache.
  Custom uploads load lazily. No per-agent queries, live-renderer imports, or circle cropping.
- `AgentIdentity`: agent avatar and name. Human identities keep `Identity`.
- `AgentCharacter`: lazy live hero with state and optional tracking-region
  props, plus an explicit `trackingScope="page"` for onboarding and agent headers. One live renderer per view; other instances keep their still image.
  Reduced motion, offscreen content, renderer failure, and static states do
  not run the animation loop. Pointer tracking defaults to its region and is off for touch.

Onboarding stores the eventual palette in its existing draft and presents gray
until verified connection/hiring succeeds. Reconnect never randomizes identity.
Names, explicit status badges, and status text remain authoritative.

<a name="source-doc-agent-personas--development-and-verification"></a>

#### Development and verification

ClipLab provenance/licenses are under `packages/shared/src/cliplab/`.
Palette tokens originate in `ui/src/index.css`. After deliberately introducing
new versioned artwork, `node scripts/sync-agent-palette-tokens.mjs` synchronizes
the TS palette data; `--check` detects drift. This does not generate images.

Storybook: **Agents / Personas**. Run with
`PAPERCLIP_STORYBOOK_API_URL=http://localhost:<isolated-port> pnpm storybook`.
`pnpm build-storybook` automatically packages all finite avatar presets (17
palettes plus muted gray, nine poses, eleven logical sizes, both densities).
The build uses the same bounded Node worker pool, SVG renderer, and Sharp pipeline
as the API. Storybook-only URL resolution points to relative PNG paths under the
published build, including branch-prefixed deployments. Production Paperclip
continues to use its on-demand API; no image generation runs during agent creation.
The generated files are build output, never committed. A manifest records image
hashes and pixel dimensions; deployment verification fetches every image and checks
its content type, PNG signature, dimensions, and hash. Dev Storybook still uses the
API proxy for cold-cache and regeneration testing.

The onboarding motion values live in `ui/src/motion-tokens.css`, imported by
`ui/src/index.css`. The JavaScript choreography reads these CSS tokens and uses
the same stylesheet for defaults before styles load. Reduced motion removes
transition durations; the connection status hold remains readable.

Focused checks:

```sh
pnpm exec vitest run packages/shared/src/agent-appearance.test.ts server/src/__tests__/agent-avatars.test.ts
node scripts/sync-agent-palette-tokens.mjs --check
node scripts/sync-cliplab-character.mjs --check
pnpm check:token-gates
pnpm build-storybook
```

The 500-avatar story must create zero WebGL contexts and load no live runtime.
Use fixed poses/times for screenshots and Linux for authoritative visual
baselines. Verify cold and warm URLs, reduced motion, reconnect, and saved
appearance after refresh alongside normal typecheck/test/build checks.

Linux visual/performance checks (against the self-contained built Storybook):

```sh
pnpm exec playwright test --config tests/storybook-visual/agent-personas.config.ts
```

Use the Playwright 1.62.1 Noble image for authoritative Linux baselines. The suite
covers both themes, palette and size grids, every expression, fixed-pose SVG/WebGL
pixel comparisons, repeated mounts, context loss, delayed/failed images, and the
500-avatar no-WebGL/no-live-download/no-frame-loop contract. Baselines follow the
existing Storybook visual artifact workflow; they are not application assets.

<a name="source-doc-agent-personas--acceptance-record--2026-09-10"></a>

#### Acceptance record — 2026-09-10

Implemented in `codex/agent-personas`, based on `5cb4f061d`, with the original
checkout left unchanged. Verification used disposable embedded-Postgres data,
a local MinIO container, and Playwright's Linux Noble image.

| Check | Result |
| --- | --- |
| Repository typecheck and build | Passed |
| Token gates and palette-token synchronization | Passed |
| Storybook production build | Passed |
| Linux visual/performance suite | 30 passed; exact snapshot comparison passed |
| Static/live agreement | Rest at 16/24/48/256 logical pixels, both densities; all eight animated expression snapshots at 128px/2× |
| Avatar endpoint | Cold/warm requests, concurrency, deletion, retry, ETags and invalid parameters passed |
| Real local-disk and S3-compatible storage | Passed; persisted warm cache reused by a fresh service instance |
| Compiled API-only smoke | Passed with TypeScript stripping disabled, no UI and a native worker |
| Persistence and contracts | Creation, saved draft, SQL backfill, approvals, duplication, portability and revision restoration passed |
| UI/runtime lifecycle | Reduced motion, one live owner, scoped pointers, hidden/offscreen suspension, failures and disposal passed |
| Hands-on app | Stable rename/reload, fresh duplicate assignment, paused static portrait, matching task/list/configuration identities passed |

The broad `pnpm test:run` verification was completed in its groups/shards after
resource-contention retries. General server (8,347 tests), UI (5,619), CLI (484),
DB (133), and adapter/plugin source suites (2,235) passed. Remaining route suites
and the added persona/contract tests passed after the OpenAPI coverage update.
The queued-comment suite exposed a pre-existing fixture-cleanup failure: run
claims created dependent runtime rows, so swallowed foreign-key errors left the
`QUE` company behind. Its isolated-database cleanup now truncates the company
fixture graph with cascade; all 17 tests pass together. No production queued-comment
behavior changed. Verification completed across the repository runner's groups
and shards, with targeted reruns after fixes, rather than another monolithic run.

Actual provider sign-in was not completed: the disposable instance had no managed
sandbox available for sign-in. Onboarding gray/loading/success transitions were
covered in Storybook and the onboarding tests. The app is usable in local-trusted
mode; this standalone worktree has no managed issue identity or login handoff.

The reviewed Linux candidate archive is generated at
`tests/storybook-visual/baseline-review/snapshots.tgz`. It remains a local review
artifact; the existing baseline manifest was not repointed to an unpublished URL.

<a name="source-doc-agent-personas--placement-and-sharpness-refinement--2026-09-10"></a>

#### Placement and sharpness refinement — 2026-09-10

The overview/configuration header owns the live character beside the agent name
and follows the pointer across the whole page; there is no second hero in the
overview body. The new-agent dialog and setup page
use a larger, padded character frame with page-wide mouse tracking. Other
placements retain region-scoped tracking. Touch, reduced motion, hidden views,
and unmount cleanup still disable tracking and frame scheduling.

Live canvases render at twice the display density (capped at 4×), with a 1024px
face texture and padded framing for rotations and expression props. This affects
only the live renderer: existing versioned PNG URLs retain their original pixels.
The Snapshot Agreement story provides explicit 1×/2× controls and labels the
actual PNG and WebGL pixel dimensions for a fair comparison.

`Agents / Personas / Full pages` includes the actual application shell and route
components for all agents, agent overview, task detail, dashboard, the new-agent
dialog, and the connection page. Fixtures stay in Storybook; these examples do
not read or mutate the running company's data. Dashboard activity rows now use
the same agent avatars as its active-agent and task placements.

Refinement verification: 38 Linux Playwright checks passed, including exact
comparison with the reviewed snapshots for all six full-page stories and
corner-pointer clipping checks at 1×/2× display density. The 500-avatar view
still loads no live renderer or WebGL contexts. All 18 targeted appearance,
component/runtime, and avatar endpoint tests passed, as did shared/UI typechecks,
token gates, UI build, and Storybook build. Hands-on inspection confirmed the
single animated header at `/PER/agents/persona-tester-renamed/overview` and the
larger onboarding character in the real route components. The repository-wide
checks above were not repeated for this UI refinement.

---

<a name="source-doc-dependency-wake-recovery"></a>

## Dependency wakes and deliberate stops

来源 `doc/dependency-wake-recovery.md`

<a name="source-doc-dependency-wake-recovery--dependency-wakes-and-deliberate-stops"></a>

### Dependency wakes and deliberate stops

A task can remain blocked after all recorded dependencies finish. Its assignee
may be waiting for an external action. Blocking its own task does not request
another dependency wake. The periodic recovery sweep preserves this decision,
including native status decisions attributed to the assignee's bound run.

Title, monitor, and other unrelated edits do not change this wait. A later
assignment, status, or blocker-set update permits reconciliation again. A blocker
that completes or finishes workspace export after the wait also permits a wake.
The export must name the blocker issue. An export from the waiting task or an
unattributed operation in the same shared workspace does not remove its wait.
Normal readiness, duplicate-wake, interaction, pause, and execution gates still
apply. A board transition into blocked keeps the existing recovery behavior.

A dependency completion can arrive while the assignee answers a question about
the blocked task. Its saved wake waits behind that turn. Deferred-receipt recovery
reconstructs these dependency wakes after the turn and its cleanup finish, even
when they contain no comment or interaction response. It uses the existing
release and dispatch checks; task cancellation, agent pause, and pending cleanup
still prevent execution.

Cancelling a run or pausing its agent suppresses immediate stranded-work recovery.
A queued user message remains a separate continuation request. The release path
still preserves independently authorized deferred input; stopping the old run
does not discard that input or grant permission to replay its old tools.

---

<a name="source-doc-execution-github-identity"></a>

## GitHub identity during agent execution

来源 `doc/execution-github-identity.md`

<a name="source-doc-execution-github-identity--github-identity-during-agent-execution"></a>

### GitHub identity during agent execution

Shared agents use the GitHub connection of the person whose accepted instructions they are executing. Task ownership remains unchanged. GitHub is optional: ordinary work can start without a connection. Managed launchers provide a default author for local commits; private checkouts and authenticated API calls still require eligible credentials.

<a name="source-doc-execution-github-identity--accepted-instructions-and-continuations"></a>

#### Accepted instructions and continuations

`run_identity_contexts` records ordered revisions, stored message authors, originating causes, parent contexts, acceptance state, and redacted GitHub outcomes. `heartbeat_runs.active_identity_context_id` selects the current revision. Existing historical runs are not backfilled with inferred authorship.

Human messages use their stored authenticated author. Queued messages retain their delivery order. Accepting steering reserves a pending revision before delivery, then activates it after the provider acknowledgement. Rejected delivery leaves the prior revision active. An uncertain acknowledgement holds new credential acquisition; a later acknowledgement or its authenticated native event receipt reconciles the reservation. Replays cannot reactivate an older revision. Activation locks the task before the run, matching task and queue mutations so concurrent status changes cannot deadlock identity initialization.

Delegated work and interactions persist their originating context. Retries retain the originating run's active context. Background continuations carry their source run; dependency wakes use the task's continuation context, independently of its owner. Scheduled and webhook routines use the routine's responsible person; manual invocations use the caller, and edits preserve the routine's responsible person.

An accepted connection request continues for the addressed person who connected
the account. If an authorized transfer changed that person, the new run records
a connection handoff and keeps the original context as its audit parent.
Declined or automatically closed requests and ordinary approvals retain their
originating identity. Automatic retirement observes the addressee's existing
access; its wake does not attribute work to that person or authorize use of that
person's accounts. A request transfer alone cannot authorize that identity.
Retries keep the previous run's latest accepted context,
even when the retry still references the original request. If that context is
unavailable, a retry that references a connection request stops instead of replaying
the handoff or falling back to another person. An ordinary approval retry
restores the approval's saved originating context when the prior run never
initialized an identity, including an explicitly absent person. Otherwise,
an ordinary retry after a
preparation failure retains its existing responsible-user resolution when no
identity context was initialized. It prefers the source run's stored person
when available and can process newly authorized messages. It does not adopt
the task's old continuation identity. A new explicit operator action retains
precedence.
A transfer grants no
credential access; connection selection still checks the new person's grants and
policies.

<a name="source-doc-execution-github-identity--managed-github-operations"></a>

#### Managed GitHub operations

Executions with managed GitHub configured receive token-free `git` and `gh` launchers. Each launcher invocation resolves one eligible credential from the current run's accepted identity at operation start. A `gh` command's child Git processes inherit that command's captured identity; later steering does not change already-started operations.

When the broker returns a managed credential, `gh repo create`, its
`gh repo new` alias, and `gh repo fork` stop before they run. The message
names the connection's `create_repository` or `fork_repository` tool. Those
tools apply the connection's tool access rules, approvals, owner defaults, and
audit, which a raw `gh` command cannot. The agent then uses Git to push to the
new repository or to clone the fork. `--help` still runs. Without a managed
credential, `gh` runs these commands unchanged. This guidance is not a
security boundary: any command that receives the token can call the GitHub API.

A `git` command that never uses the network does not ask the broker. The launcher reads past the global options, such as `-C` and `-c`, and checks the subcommand against a short list (for example `status`, `diff`, `diff-files`, `write-tree`, `log`, `rev-parse`, `add`, `config`, `branch`, `checkout`). This includes the index comparison and tree writing used by workspace snapshots. An unknown subcommand or option still asks. `commit` and `var` still ask, because the managed author comes from the broker answer. The launcher keeps no broker answer between invocations and never writes a credential to a file.

A local command can still need GitHub. In a partial (blobless) clone, `git show`, `git blame`, `git log -p` and a checkout of another revision fetch the file contents they need from the origin. For a local `git` command, the launcher sets itself as `GIT_ASKPASS`. Git calls askpass only after every credential helper declines. The launcher answers only for `https://github.com` and `https://www.github.com`. It asks the broker on the first password prompt and keeps that answer in memory for the rest of the command, so one command asks the broker at most once. A command that fetches nothing does not ask the broker. Askpass prompts reach the command's launcher through a Unix socket in a private temporary directory. If that socket cannot be created, each prompt asks the broker itself. Anonymous launchers and launchers without a broker capability do not set askpass.

GitHub credential capture reads the current task, project, and retained trust
policy bindings without transferring saved prompts, runner profiles, results,
or log excerpts. It keeps the existing task/run lock order and accepted-identity
reconciliation. Other identity callers retain their complete execution input,
including the native input required by project creation authorization.

Native runners retain a session-owned broker and launcher path across warm turns. The provider keeps an opaque transport token, not a GitHub credential or the previous run's signed capability. After acquiring exclusive session ownership, the controller binds the broker to the current company, agent, task, and run. Requests cannot choose another run or responsible person. The broker rejects requests while idle and discards credential responses if their run binding changed during acquisition. Each operation still rechecks the live run, accepted identity, grants, and trust policy through the shared credential resolver. Changing run IDs alone no longer replaces the provider process; changes to authentication mode, provider credentials, permissions, or other session configuration retain their existing retirement rules.

The session broker listens only on controller loopback and accepts only its authenticated GitHub credential operation. Remote executions reach it through the existing authenticated callback bridge. Its transport and launchers are retired with the provider session. If remote bridge startup fails, anonymous launchers keep ordinary work available; the next run retries setup with a fresh session. Controller restart/cold recovery still uses the existing checkpoint and process-recovery rules; the broker's in-memory authority is not persisted for adoption. A remote launcher reads its broker file again while it retries an unreachable broker, for up to 60 seconds. A command that runs during a controller restart thus uses the replacement broker when the restored controller publishes it. A removed broker file ends the wait at once.

The native GitHub callback bridge uses HTTP/2 only when the server-selected
`enableSandboxDuplexBridge` flag and the sandbox's verified duplex capability
permit it. Missing settings, unsupported providers and failed channel startup
keep the authenticated file bridge. Changing the server flag retires a retained
warm bridge at the next normal run boundary, before a retained instruction copy
is claimed. A lost HTTP/2 channel also makes the broker unavailable and retires
that warm session at its next admission. An unchanged flag and a healthy broker
permit reuse. Normal session cleanup closes the channel as an orderly completion.
This selection changes transport only; operation-time credential checks remain
the same. Local and SSH execution retain their existing transport.

Other adapters continue using the run-scoped signed capability and public broker endpoint. That endpoint rejects browser origins and session cookies, validates a distinct signed runtime scope, and rechecks the company, agent, and live run. GitHub credentials are returned only to the managed command process, never persisted in identity history or injected into the long-lived provider process.

Low-trust executions cannot receive raw GitHub credentials, including dedicated
agent tokens. The broker rechecks current agent, project, task, and retained run
policies before credential resolution. An external guest's internal sponsor is
accountable for the task, but does not authorize using the sponsor's account.
Read-only access must use separately authorized tools that enforce that boundary.

Server-side Git operations and GitHub gateway calls follow the same selection rules. Approved gateway operations retain their signed originating identity. Connection audience and tool policies continue to apply to the selected person's connection. Native catalogs remain stable across identity changes, but each invocation resolves the selected grant again. Personal OAuth secret declarations survive connection pauses and metadata edits.

Native task completion verifies PR merges with the run's current accepted GitHub
identity, using the same live grant and trust checks as managed commands. A
revoked or unavailable managed connection cannot fall back to another identity.
Runs without a managed identity retain the legacy company-token lookup and the
public-repository restriction on instance-wide tokens. A saved work-product
status is never proof of a merge; GitHub must confirm it before completion.
Server-side reassessment may recheck a succeeded run using its persisted accepted
identity and current grants. That check does not permit command credential
acquisition after the run ends.
Completion identity capture uses the same task/run locks and steering
acknowledgement reconciliation as command credential capture. An unresolved
steering reservation blocks credential lookup, including after a run succeeds.

Managed commands disable ambient Git credential helpers, Git global/system configuration, host GitHub CLI configuration, and host SSH identity access. Per-operation GitHub CLI configuration is isolated in a writable configuration directory beneath the managed launcher directory. Missing credentials clear previous author and token values; no teammate, standing delegation, host token, or company-default user's account is substituted. Anonymous/local operations remain available where supported.

OpenCode retains the controller-projected GitHub broker environment through
runner startup and provider startup. Shell operations acquire credentials for
the active run through that broker. They do not require a persistent GitHub CLI
login or inherit an ambient host broker capability.

Claude through native ACPX retains the controller-projected broker URL and
session/bridge capabilities alongside its managed launcher paths through both
the Rust daemon-to-sidecar and TypeScript provider launch boundaries. Both isolated
and preconfigured homes use this transport for shell `git` and `gh` operations.
These capabilities stay out of persisted session environment data. Raw GitHub
tokens remain confined to each managed command; ambient host capabilities and
task-supplied broker overrides are excluded. A working connector tool alone does
not prove that the terminal received its broker transport.

The Rust sidecar launch accepts this transport only for Claude with a nonempty
managed launcher directory. Existing saved sessions retain their profile and
checkpoint format. A running provider needs its normal retirement and restart
to receive the repaired launch environment; reconnecting the GitHub account
does not repair a process that already started without the transport.

Without a managed identity, local commits default to
`Paperclip <noreply@paperclip.ing>`. The launcher writes this token-free default
to a private per-operation global Git configuration file, removed on exit.
Repository identity and `git -c user.name=... -c user.email=...` override it.
The launcher leaves author/committer environment variables unset instead of
guessing the host user's details. `git config --global` changes only this
temporary file; use repository configuration for persistent overrides.
If the private configuration directory or default author file cannot be prepared,
Git ignores the incomplete file. Local commits still require an explicit
repository or command identity when no managed identity is available. A failed
default author write does not remove valid managed credentials. Managed shell profiles
remove empty identity overrides after environment merging, so agents do not
need to unset them per command. A captured managed identity still takes
precedence over repository configuration.

Remote launchers prepend their directory to the execution target's effective
`PATH`. An explicit remote `PATH` override is preserved; otherwise Paperclip
reads the provider's environment before staging the launcher shell files.
This keeps legacy NVM and user-local agent installations available alongside
newer images with system-wide CLIs. The generated shell files retain that
combined path with managed `git` and `gh` first. The launcher directory has
its own CommonJS package scope, so the extensionless Node launchers work
inside repositories that declare `"type": "module"` without changing the
project's package configuration. Sandbox command checks use
the same sanitized environment as execution, so a CLI visible only in the
provider's default environment cannot pass the launch check. Failed path
discovery stops startup instead of silently falling back to a minimal path.

Providers that declare concurrent sync support stage at most three independent
launcher files at once. Other providers keep serial staging. Each file retains
its content hash, upload lock, integrity check and atomic rename. A failed batch
settles all started uploads before startup rejects; later files and the final
permission step do not start. This changes startup scheduling, not credentials
or callback transport selection.

Scripts that previously read a persistent `GH_TOKEN` must use managed `git`, `gh`, or GitHub gateway tools. Managed execution skips legacy GitHub token bindings in agent, environment, project, and routine configuration before secret preflight. Configure personal or dedicated access through the GitHub connection instead. Directly invoking an unmanaged executable or retaining a token obtained during an earlier invocation is outside the managed invocation contract.

<a name="source-doc-execution-github-identity--legacy-hosts-and-networking"></a>

#### Legacy hosts and networking

When no managed GitHub connection is installed for an agent, standard-trust
local and SSH executions retain that execution host's existing Git and GitHub
CLI credentials, configuration, credential helpers, and SSH agent. Paperclip
does not import controller credentials into an SSH target. Sandbox, plugin,
and low-trust executions do not receive this compatibility fallback. Once a
managed connection is configured, unavailable or revoked access never falls
back to host authentication. Switching modes replaces the provider process
while preserving the settled conversation.

Runner network access is independent of GitHub credentials. The controller
enables networking for standard-trust execution. Low-trust runs and runners
without a controller network decision retain a restricted default. An operator
can set `PAPERCLIP_RUNNER_NETWORK_ACCESS=disabled` to restrict normal execution;
user environment bindings cannot override that decision. Outer execution-
environment network restrictions still apply. The controller projects the assigned worktree's Git metadata paths so
Git can operate without exposing unrelated workspace or provider state. The
sandbox also receives read access to validated provider executable resources
and the target host's DNS and CA files, including resolver symlink targets
outside `/etc`. Provider credential directories remain isolated.

A managed broker outage does not prevent local Git operations. Launchers clear
credentials and run the command without authentication, with a redacted error
category identifying configuration setup, transport, or capability rejection.
They do not retain a previous operation's token or replay a GitHub operation.

Healthy eligible grants for the same stable GitHub account ID take precedence
over duplicates with failed health checks. Credential acquisition can retry
once against another grant for that same principal and account, before any
GitHub operation begins. Run identity diagnostics include the selected
connection and grant IDs, without credential values. Access-refresh conflicts
retry once against current state and never turn a concurrency conflict into
a reconnect requirement.

<a name="source-doc-execution-github-identity--dedicated-accounts-and-diagnostics"></a>

#### Dedicated accounts and diagnostics

An explicit dedicated-agent grant overrides personal selection. Revoked, disabled, unavailable, or ambiguous dedicated grants do not fall back to a person's account. Removing the dedicated configuration restores personal selection.

A dedicated account signs in one agent. The person who connected the account, a company owner or admin, or an instance admin can share it with other agents of the company on the connection's permissions page. Each share is an audited delegation on the dedicated grant. An agent uses a shared account for managed git and for the connection's tools only through that share list: an install of the connection or an app profile binding never gives an agent the account. An agent that has its own dedicated account uses its own account first.

Connection setup and permissions display: “This agent uses this GitHub account for everyone's work, instead of the person giving instructions.” The permissions page lists each agent that uses the account. A person who can share it sees “Share this account with other agents”.

The GitHub permissions page shows repositories across all connected accounts in one scrollable list. It has no account filter or repository search. Repository icons, private-repository indicators, refresh, and GitHub configuration links remain available. The “Add More Repos on GitHub” button opens GitHub’s app installation and repository-access setup.

Multiple eligible connections for the same GitHub account are treated as one
identity, using GitHub's stable account ID rather than its login. The resolver
selects an available grant, preferring the newest authorization with a stable
ID tie-breaker. Duplicate eligibility includes an active credential record with
the correct owner, the OAuth access-token reference, and repository access
metadata. It keeps that grant's credential and connection policy together;
it does not combine repository access or bypass connection audiences. Distinct
accounts or unidentifiable duplicate grants remain ambiguous. Managed commands
print the redacted reason when GitHub access is unavailable, while unrelated
local operations can still proceed without credentials.

Run details show identity revisions and redacted GitHub results: responsible person, selected login when available, personal/dedicated source, and an unavailable reason. Tasks do not receive an additional identity indicator or takeover action.

<a name="source-doc-execution-github-identity--deployment-and-verification"></a>

#### Deployment and verification

Deploy the schema, server broker, launcher staging, and runtime environment contract together. Already-running processes retain their original environment; only newly dispatched processes receive the broker contract. Run-scoped capabilities remain valid only while their bound run is active.

Focused coverage lives in `run-identity.test.ts`, `github-operation-credentials.test.ts`, and `github-launcher.test.ts`, alongside the native steering, gateway, routine, and callback-bridge suites. Live acceptance additionally requires two authenticated Paperclip users, two authorized GitHub accounts, and a designated disposable repository for push verification. Local commit metadata and mocked API results do not replace that live push test.

<a name="source-doc-execution-github-identity--release-procedure"></a>

##### Release procedure

1. Back up the instance database using the normal deployment procedure.
2. Build and deploy one revision containing migrations 0240–0245, the server broker, managed launchers, and the runner artifacts. Run the standard pending-migration check before admitting new runs. These additive migrations are safe to replay and do not infer authorship for historical runs.
3. Let pre-rollout executions finish with their original runtime contract. New executions must have an active identity context and the managed launcher capability before provider startup.
4. Check one ordinary run without a GitHub connection, then an authenticated GitHub operation. Inspect the run details for the responsible person and credential outcome. Verify a queued continuation on the same conversation.
5. If rollback is needed, finish or explicitly stop executions using the new broker before removing its endpoint. Keep the additive schema and identity history. Do not drop identity columns or tables to roll back application code.

Remote acceptance uses the existing paid runner workflow with a narrow selection. Run it against the same immutable revision as the release; a successful local test does not qualify a different remote runner artifact.

Identity history survives deletion of the originating agent or run, so surviving
subtasks and approvals retain their responsible person. The company foreign key and company-deletion service remove
these company-scoped records when their company is deleted. Run-scoped adapters remove their managed launcher files at the terminal boundary.
Native warm sessions retain their token-free launchers and inactive broker until
session retirement; environment deletion and orderly controller shutdown close
idle owners first. Cleanup failures are logged and do not change the run result.

Remote native sessions verify the GitHub callback bridge from inside their execution
environment before publishing the launcher environment. The probe authenticates
to the inactive broker and acquires no GitHub credential. If the HTTP/2 bridge
fails this startup check, the controller closes it and tries the existing file
bridge once. Both transports use the same live identity and credential resolver.
An unverified final bridge is stopped before anonymous launchers are returned.
This startup fallback cannot replay an agent command. A later HTTP/2 loss
still makes the warm session unavailable for reuse.

<a name="source-doc-execution-github-identity--project-authorization-for-background-repository-work"></a>

#### Project authorization for background repository work

Background provisioning and workspace maintenance have no responsible task user.
They must not retain a task's identity. A signed-in project workspace writer can
select their own active, company-installed GitHub Connector grant in project
settings and explicitly authorize the project. The binding stores the exact grant
ID and consenting user, never a credential. Revocation records a project lifecycle
event so subscribed providers can reconcile the change.

The project form asks for an existing connection when a person selects a private
repository for managed storage. Creating the project or saving its repository
selection records the explicit `gitAuthorizationGrantId` in the same transaction,
before background provisioning can observe the change. The account chooser uses
`GET /api/companies/:companyId/project-git-authorizations`; it exposes only the
viewer's eligible grants and repository IDs, with no credentials.

Missing background consent during managed workspace preparation produces a human
GitHub connection card on the task instead of retrying an unspecified storage
failure. Accepting the card rechecks project read/write access and grant ownership,
records consent and the interaction verdict in one transaction, and uses the
normal durable interaction continuation to resume the task. Declining does not
authorize the project or resume execution. A plain chat confirmation cannot grant
this access. Approval preserves authenticated sources and scoped-key/OAuth
restrictions. On Cloud, consent requests and approval recheck current owner
authority and the managed elevation setting for every authentication path.
Cached flags and saved local admin roles cannot confer Cloud owner access;
ordinary project permissions still apply when elevation is unavailable.
The remote authority lookup finishes before approval opens its task transaction.
The transaction rechecks the snapshot's identity and freshness and the managed
setting; it does not refresh remote authority while holding the task lock.
Failure settlement checks the accepted card and current repository
coverage under the task lock, so approval can arrive before or after preparation
fails. An early approval keeps its durable continuation and does not create a
new configuration block. Repository visibility uses one indexed catalog snapshot
per project read, consent check, or preparation check.

An agent can request the same card through `request_human_input` with
`interactionKind: "project_git_authorization"` and `payload: {projectId}`. The
server binds the request to the current task and enforces human consent. Existing
API clients can create a `request_confirmation` interaction with
`payload.projectGitAuthorization: {version: 1, projectId}`. The accepting human
selects one eligible grant in `selectedOptionIds`; an agent cannot accept it.

`GET /api/projects/:id/git-authorization` returns the current binding and only the
viewer's eligible personal grants. `PUT` accepts `{ grantId }` or `{ grantId: null }`.
Agents cannot create this standing consent. Project workspace writers can remove it.
Core rechecks membership, Connector installation/enablement, grant status, and
repository metadata on each background use. Public repositories never require
a connection or credential. Private repositories wait for authorization before
provisioning starts, so missing consent cannot leave a failed anonymous clone.
Repository selections retain the same visibility metadata used by the UI lock.
Legacy workspaces use existing Connector catalog metadata, with anonymous
GitHub discovery only when visibility is unknown. Unknown visibility defers
provisioning; it is never assumed public. It never substitutes another grant
when the selected one fails. Replacing a grant requires explicit reauthorization.
Project consent follows the selected connection's current GitHub repository access,
including repositories added to the project later. It does not create a second
repository approval list. Project repository editors may add sources within that
connection's access; manage permitted repositories in the GitHub connection.
Background export also rechecks the consenting user's project read access and the
project's existing trust policy. Low-trust or unverified projects cannot export a
raw credential through standing consent.
Cloud owner access is rechecked through current Cloud authority and the managed
owner-elevation setting on every private background export; saved local admin
roles cannot replace that authority. An unavailable authority check cannot confer
owner access, though explicit project membership still applies.

The trusted plugin capability `projects.git-credentials` enables
`ctx.projects.resolveGitCredential(projectId, workspaceId, companyId)`. The host
binds requests to the active project lifecycle or workspace operation; data, UI,
tool, and proactive calls do not carry this authority. Repository URLs come from
stored project workspaces. Foreground preparation uses the live run's accepted
identity and standard trust checks, even when background project consent exists.
Maintenance ignores originating run/agent context and uses project consent only.
Core delivery-proof cleanup uses the same project consent before contacting GitHub,
bound to the provider's stored source project and repository. It repeats authorization
for the final proof before removal; a changed source or revoked grant retains storage.
After archival, existing consent remains usable only for host-issued workspace
inspection and removal. New provisioning and new consent remain blocked.

A background refusal that only a person can clear carries a closed reason in the
JSON-RPC error data: the project has no GitHub authorization, the selected
authorization is gone, it does not include the repository, or its credential is
unavailable. `readHostCallRefusalReason(error)` from `@paperclipai/plugin-sdk`
returns `git_authorization_required` for these refusals and `null` for every
other failure, including scope, trust-policy and transient errors. A credential
lookup that fails temporarily, such as while another request refreshes the same
OAuth grant, is a transient error and carries no reason. A storage
provider can use it to report `credential_unavailable` instead of waiting for
storage that cannot be provisioned until someone authorizes or reconnects GitHub.
Core's message text stays in the RPC message; plugins must not parse it.

The provider receives a transient GitHub token with its existing provider
permissions. This is not a repository-scoped or read-only token minting API.
Only grant-listed repositories can trigger background export. Plugins must never
save tokens in entities, state, configuration, operation receipts, or logs, and
must send them only to trusted execution infrastructure over HTTPS. Revocation
prevents subsequent credential acquisition; it cannot recall a token already
sent to an in-flight operation. Existing tasks and Git credential fallback rules
outside this plugin API are unchanged.

<a name="source-doc-execution-github-identity--plugin-owned-task-command-environments"></a>

##### Plugin-owned task command environments

Task-only environment plugins negotiate `githubCredentialBrokerVersion: 1` and
receive the current run's broker capability through structured preparation.
Core does not prescribe executable names, files, scripts, or a staging layout.
The plugin owns its command implementation and isolates ambient host identity.
See [the plugin broker contract](plugins/REFERENCE.md#source-doc-plugins-plugin-runner-execution--operation-time-github-credentials).
These task providers use the signed, run-scoped public broker endpoint; they do
not require the controller's remote shell or session callback bridge. Warm task
preparation replaces the capability before the next run's commands. Credentials
are still captured separately for each operation through the same live resolver.

---

<a name="source-doc-fast-responses"></a>

## Company fast responses

来源 `doc/fast-responses.md`

<a name="source-doc-fast-responses--company-fast-responses"></a>

### Company fast responses

Fast response is an optional company service that acknowledges an accepted human turn while the assigned agent follows its normal execution path. It starts disabled. First enable **Experimental fast responses** in **Company settings → Experimental**; this reveals Connections below Environments and allows generation. Turning it off hides that page and suppresses new requests and pending delivery, while retaining settings, history, and recorded charges. Decision model setup remains accessible under General while the experiment is off. Configure a shared API connection and model in **Company settings → Connections → Fast response**, beside the decision model configuration. OpenRouter's recommended model is `openai/gpt-oss-120b`. Subscription accounts are ineligible.

The direct Vercel AI SDK service supports OpenAI Responses, Anthropic Messages, Google, xAI, OpenRouter, Bedrock, and connection-configured Responses, Messages, Chat Completions, and local endpoints. Routing, region, endpoint and authentication come from the saved connection. Model choices reuse existing catalogs; custom endpoints permit manual IDs. Decision-model execution is independent.

**Allow company-sponsored fast responses** defaults on. It covers accepted external senders without linked Paperclip users. A linked user must retain both task access and connection audience permission; denial never falls back to sponsorship. Connection management permissions govern settings, model selection and tests. Costs history uses company cost visibility, with task links checked separately.

<a name="source-doc-fast-responses--accepted-turns-and-receipts"></a>

#### Accepted turns and receipts

Task creation, task comments (including comments submitted with updates), persistent agent chat, steering and queued follow-ups enqueue at human acceptance boundaries. Shared external chat intake covers the existing Slack, GitHub and other chat connectors; email has its own authorization and publication adapter. Experimental board chat uses the same inference service.

Personal Dot chats show ordinary run progress while Dot prepares its reply. Dot supplies the answer in that conversation.

The durable request is unique by `(company_id, source_key)`. The worker runs at most eight pending requests per sweep, receives database work signals, and expires excess work. A claimed request is never regenerated after a restart. A stale claimed request becomes an unknown billing outcome with its reservation retained.

The visible acknowledgement is an ordinary attributed issue comment with server-owned `origin = fast_response`, a request reference and no heartbeat run. Its source turn is retained on the request. Message details explain its provenance. It must not settle a conversation, supersede an interaction, count as recovery progress, trigger an agent subscription, or inherit a worked-run summary. Agent context labels receipts and includes standing guidance to start substantive work without another generic acknowledgement. Receipt insertion does not steer or interrupt an active model.

<a name="source-doc-fast-responses--bounded-generation-and-delivery"></a>

#### Bounded generation and delivery

The prompt includes the current message, agent name, accepted/queued state, permitted task title, up to two prior visible turns, and attachment names/types only. External adapters supply only destination-authorized context; they do not copy the internal task history. The serialized prompt has a 4 KiB limit, dropping older turns first and marking a shortened current message. Instructions are sent as a system message, with conversation content as untrusted data.

For work, generation requests a brief reply that leads with the assistant's next action and omits stock acknowledgements and exclamation points. Greetings and short follow-ups use recent conversation when it gives them meaning. A simple greeting can get a brief greeting back. An unqueued English greeting without attachments may get an open invitation when the caller has verified that there are no prior turns. The limits are 256 output tokens and 320 visible characters. Optional reasoning is disabled or minimized where supported. There are no tools, agent runtime, repository access or SDK retries. Empty, overlong, truncated or unsafe formatted output is discarded. Other question-shaped output is discarded, along with any receipt that copies a quoted or inline-code literal in full. The prompt prohibits invented findings, completed-work claims and ETAs, and distinguishes queued work from execution.

In Paperclip chat and task chat, the acknowledgement stays visible as the opening paragraph. Consecutive progress comments and the answer from the same agent run follow under one name. The expandable work steps appear below the answer. Copy includes all the paragraphs and feedback applies to the last answer. Each comment keeps its own ID and timestamp in storage.

The recent history window can include up to three extra comments at its older edge to keep a progress update, acknowledgement and human prompt together with the answer. Older history remains available through More messages.

For a comment, the thread groups adjacent replies only when the same agent answers in the run that consumed the source message. For a new task, the opening acknowledgement can continue into the same agent’s first response. An intervening message or missing source leaves the comments separate. If the agent starts replying before publication, Paperclip suppresses the pending acknowledgement.

The assistant names one thing it will examine. It uses the language of the request even when the user asks for a deliverable in another language. For common English requests to check access, read private or linked content, or repeat exact quoted wording, Paperclip uses a local acknowledgement and releases the budget reservation with zero usage. Other requests can receive a specific generated note. Checks replace likely answers, recommendations, access claims, progress claims and promises of a result. A replacement keeps the original provider charge. These checks rely mostly on English phrasing and can miss claims or replace safe notes.

The deadline is three seconds from acceptance through publication admission. Access, configuration, source validity, assignment, pause/cancellation, conversation generation and real-agent replies are checked before admission and again before the comment/outbox is committed. Native visible text also suppresses obsolete receipts. Failure quietly preserves existing progress feedback.

External publication uses the existing sanitized outbox, exact originating endpoint/conversation, transport leases and final authorization checks. Published contextual receipts suppress subsequent generic queued/working notices for the same turn. Reactions and typing remain on their existing paths. Expired receipts are not posted; ambiguous external attempts stay subject to existing delivery reconciliation rather than being blindly retried.

<a name="source-doc-fast-responses--accounting-and-endpoints"></a>

#### Accounting and endpoints

Every dispatched attempt uses shared manual-control admission fences, best-effort budget checks, its own reservation and an independent cost-ledger transaction with `usageKind = fast_response`. Settlement is idempotent, avoids the company writer mutex, and keeps actual charges even when output is suppressed. Durable budget work is evaluated asynchronously. OpenRouter supplies reported costs. Direct OpenAI/Anthropic models covered by the repository's reviewed rate cards receive explicit estimates. Unsupported pricing and ambiguous network outcomes remain unpriced, never fabricated as zero; reservations remain held until billing reconciliation.

**Costs → Fast responses** shows connection, model, tokens, cost, timing, generation outcome and current publication outcome. Operational request rows contain identifiers and safe outcome codes, not prompts. Delivered comment text remains in conversation history.

Company-scoped endpoints under `/api/companies/:companyId/fast-response`:

| Method/path | Purpose |
| --- | --- |
| `GET /` | Settings, eligible shared connections, management capability |
| `PUT /` | Save enabled, connection/grant, model and sponsorship |
| `GET /models?connectionId=…` | Existing catalog or connection-configured models |
| `GET /availability` | Local authorization/connection availability, no inference |
| `POST /test` | Fixed border-styling sample; text, duration and usage; no conversation comment |
| `GET /history` | Metadata-only usage history with existing cost date/limit parameters |

<a name="source-doc-fast-responses--verification"></a>

#### Verification

Provider-contract tests use the real SDK adapters with mocked HTTP, including endpoint/auth/model/output/token/abort/error behavior. Database tests cover deduplication, simultaneous workers, provenance, completion isolation, revoked audience access, real-reply races, source mutation/deletion/cancellation/reassignment, retained charges and unknown billing. Stories cover configured, disabled, revoked, testing, timeout, result and mobile settings states.

Live OpenRouter latency, prompt quality and complete Paperclip/Slack/GitHub journeys are a separate evidence category. Passing contract tests does not establish those live results. Live verification requires an authorized OpenRouter connection and designated channel test destinations.

---

<a name="source-doc-heartbeat-internals"></a>

## Heartbeat and background work internals

来源 `doc/heartbeat-internals.md`

<a name="source-doc-heartbeat-internals--heartbeat-and-background-work-internals"></a>

### Heartbeat and background work internals

Module map and behavior notes for the heartbeat service and the server's background workers. The rules are in [Heartbeat execution boundaries](../rules/heartbeat-execution-boundaries.mdc).

<a name="source-doc-heartbeat-internals--agent-status-recovery"></a>

#### Agent status recovery

Lifecycle verification stops automatic attempts after missing authentication,
an unavailable model or command, an invalid working directory, unexpected
probe output, or an owned AI account selection refusal. Account selection guidance
names missing defaults, unavailable accounts, incompatible bindings, missing
responsible users, or credential sharing requirements without provider error text. A generic failed test gets up to three failures before automatic
checks stop. The saved `verificationFailures` count only advances when the host
verification test fails; claims deferred before the test do not spend that budget.
An explicit retry or execution configuration change resets that count.
The agent stays in `verifying`
with execution paused and a safe error message. Its saved lifecycle operation
records `retryRequired`; process restarts and queue scans retain that wait.
Changing execution configuration or using **Retry now** clears it and runs the
normal verification again. Name and title edits do not restart verification.
Timeouts, unavailable test environments, plugin outages and unclassified runtime
failures retain automatic retry. Pause, termination, resource cleanup and idle
sleep checks keep their existing safety gates.

Remote directory and command checks preserve timeout, interruption and transport
failures as typed execution-target failures. Adapters carry that signal in the
optional `AdapterEnvironmentCheck.retryable` field. A retryable error becomes
`test_environment_unavailable` before configuration classification, so it neither
parks verification nor consumes the generic failed-test budget. A completed check
that confirms a missing directory or command still waits for configuration repair.

The retry persistence tests can use a dedicated local PostgreSQL database ending
in `_test` through `PAPERCLIP_LIFECYCLE_VERIFICATION_RETRY_TEST_DATABASE_URL` when
embedded PostgreSQL is unavailable. The test validates that URL before use.

Heartbeat completion locks the agent row before it reads remaining running work
and writes the agent status. A concurrent execution start cannot be overwritten
by a completion that read older run state. Run terminalization and agent status
finalization remain separate steps. If the process exits between them, the
existing startup and periodic orphan-run recovery pass repairs stranded agent
statuses after a five-minute grace period, at most 25 agents per pass.

The repair requires finished runs and wake requests, expired controller ownership,
settled accounting and retries, and no pending resource or instruction cleanup.
It also checks the shared local execution sets. It rechecks under an agent row
lock, preserves pause and retirement, and records the correction in the same
transaction. It preserves run history and does not invent a heartbeat timestamp.
The latest failed or timed-out run produces an error status. This adds no timer,
provider call, or automatic workspace wake. Idle sleep checks remain independent.
Failed lease history uses the same exact cleanup proof as idle sleep. Cleanup
queues are checked separately from retained run metadata. Recovery queries have
a two-second statement timeout, and the repair stops starting new candidates
after five seconds. A repair failure is logged without rejecting the rest of
orphan recovery.

```sh
pnpm exec vitest run server/src/services/heartbeat/agent-status.test.ts server/src/__tests__/heartbeat-agent-status-recovery.test.ts
```

<a name="source-doc-heartbeat-internals--queued-run-dispatch-order"></a>

#### Queued run dispatch order

When an agent is at its concurrency limit, each freed slot starts the next
queued run chosen by `server/src/services/heartbeat/queued-run-dispatch-order.ts`.
The "place in line" a waiting task shows uses the same facts and order
(`queued-run-line.ts`).

Runs fall into four tiers, started in this order:

1. **Person.** A run a person asked for (an assignment, comment, chat message
   or Retry by a board user, itself or through its source chain), and any other
   non-recovery run on a task tree a person created. A task belongs to such a
   tree when it, or any task above it, has `createdByUserId`. This covers an
   agent's subtasks of a person's task and the parent's resume once they
   complete (`issue_children_completed`), so a half-finished task is not left
   behind newer tasks.
2. **Work.** Other agent work, such as a tree an agent or routine started.
3. **Recovery** and 4. **old recovery backlog.** System recovery wakes, even on
   a person's tree.

A clean continuation is not system recovery. It is an `issue_continuation_needed`
run queued because its source run hit the tool-call loop limit
(`livenessContinuationReason: agent_tool_call_loop`), when the source run
succeeded, is not itself such a continuation, and the run is not a failure retry
(no `retryOfRunId`, `retryReason` or `previousRunId`). It takes its task's tier,
so a person's task that continues its own work stays with that person's work.
Its start still uses up the recovery share, so recovery-reason starts do not
increase. Later hops of a loop chain and every failure retry stay in the
recovery tiers. The provenance check is in `queued-run-provenance.ts`. The
dispatch query and the place-in-line query both read its
`QUEUED_RUN_ORDER_CONTEXT_KEYS`, so they see the same context fields.

Within a tier, runs are ordered by readiness (in progress first), then task
priority, then age, oldest first. A newer run on a person's tree never passes
another person's equally ranked task that has waited longer.

Fairness bounds:

- **Oldest-run share.** Every `OLDEST_DISPATCH_SHARE` (4th) start goes to the
  longest-waiting ready run that has waited past `QUEUED_RUN_AGING_MS`
  (60 minutes), preferring runs people wait on. So even while a deep tree keeps
  adding in-progress or higher-priority work, another person's new task starts
  within 60 minutes plus 4 x (aged person-tier runs queued before it + 1)
  starts.
- **Recovery share.** Recovery takes every `RECOVERY_DISPATCH_SHARE` (4th)
  start from lower-tier work. It is held only while a run a person asked for is
  ready, not for the rest of a person's tree, so a deep tree cannot hold
  recovery indefinitely.
- **Scope.** Queues are per agent, and agents belong to one company, so tree
  priority never moves one agent's or company's runs ahead of another's.

Tree membership is read in one recursive query per dispatch pass, walking each
queued task's parent chain by the `(company_id, id)` unique index and stopping
at the first person-created task (at most 32 levels). It runs only when the
agent has more than one queued run.

<a name="source-doc-heartbeat-internals--run-history-authorization-reads"></a>

#### Run history authorization reads

Run history reuses the authorization service's batch read API for distinct task
bindings. Existence checks remain company-scoped and use batches of at most 500
IDs. Missing or foreign tasks stay unreadable in every privacy mode. The batch
snapshot lasts for one request only; the next request checks current grants,
membership, and run restrictions again. Adapters that expose only `decide`
retain the individual-read path with duplicate bindings shared within the request.

<a name="source-doc-heartbeat-internals--config-freshness"></a>

#### Config Freshness

Agent, project, environment, secret, skill, and workspace config edits are sampled at the next run boundary. A heartbeat that is already running finishes with the config it started with. Native runners project explicitly configured task environment variables into provider processes and tool commands, including custom `PAPERCLIP_*` names such as `PAPERCLIP_PAGE_BUCKET`. Adding, changing, or removing a projected variable replaces a retained provider process at the next run boundary. Unchanged variables permit process reuse. The projection contains names only; secret values stay in the child environment. Ambient host secrets are not projected. Native projections allow up to 128 variable names, 64 KiB per entry, and 256 KiB of values in total. These native launch limits do not apply to legacy adapter configuration. Runtime authority, provider login credentials, and process-loader settings use their existing restricted paths.

Native OpenCode applies that projection when starting `opencode serve`, so its
shell tools receive both plain bindings and resolved company secrets from
`adapterConfig.env`. Forwarded values participate in diagnostic and provider-trace
redaction. The isolated HOME, provider credential proxy, and GitHub broker retain
their existing launch rules. OpenCode owns the `OPENCODE_*` and `XDG_*`
configuration variables; task bindings cannot override them.

When effective run config changes, Paperclip may intentionally skip a saved adapter session, refresh persisted workspace runtime config, replace a reused execution workspace, or avoid reusing a sandbox/environment lease. Fresh execution can lose adapter-specific session, workspace, or sandbox state; correctness of the next run's config takes priority over continuity. Plain environment values affect freshness through value hashes; run result JSON and workspace operation logs expose only the non-sensitive freshness decision categories, without storing secret values, full env maps, provider credentials, or private path details.

A workspace-provider plugin owns the files of the workspaces it prepares, so the run environment only decides where the runner executes. For these workspaces, a changed environment configuration is a refresh, not a replacement: Paperclip records the new workspace fingerprint once and reports the drift in that run only. Other replacement-class changes, such as the repository or base ref, keep the replacement decision.

The saved-session fingerprint covers only inputs that can change what the provider thread saw or may do, or what the native session digest compares before a follow-up turn attaches to its warm Runner. It leaves out the agent config revision row itself (its id and time), agent identity and display fields that tools read live, turn timeouts, the legacy kill grace, permission keys of a provider that is not selected, wake scheduling (`runtimeConfig.heartbeat`), the environment row's update time and selection source, and the environment's release, log-streaming, and RPC-timeout settings. Lifecycle inputs stay in: the lifecycle mode, the agent and environment warm idle windows, and the environment's lease reuse, because they become `session.lifecyclePolicy`, and a kept session with a different policy cannot attach to its warm Runner. `server/src/services/heartbeat/session-fingerprint-inputs.ts` classifies every input with the reason. Its tests fail when an agent revision field, a runner config schema field, a provider permission key, or an environment config key appears without a classification, when a new field reaches a hashed category, or when an excluded runner key reaches the native execution input. An unknown adapter or runtime config key is hashed. A session saved with the previous fingerprint composition is accepted once for the same inputs, so an upgrade does not discard saved sessions.

An explicit `reuse_existing` Git workspace keeps its recorded source repository, including after its project-workspace row is deleted or the project primary changes. The server verifies the original company, project, repository origin, and worktree registration before reuse. It does not attach a deleted association to the new primary. A conflicting explicit project-workspace selection, missing source identity, or an unverified legacy local checkout blocks the run. Restore the original source. Before intentionally clearing the existing-workspace binding to choose a new repository, review and preserve its retained work. Missing worktrees may be reconstructed only from the verified original source; current project defaults are not a fallback.

On a GitHub follow-up that requires `read_current_wake_comments`, the
native Runner can use the task history delta when it verifies the matching
provider session. The wake still requires the complete bound comment read and
carries the admitted review configuration and current completion contract.
A fresh provider session receives the full bounded bootstrap.

<a name="source-doc-heartbeat-internals--heartbeat-service-extractions"></a>

#### Heartbeat Service Extractions

Routine and issue-monitor dispatch uses saved future deadlines through
`server/src/services/scheduled-work.ts` and the existing delivery coordinator.
Startup restores the next deadline. Routine edits and monitor changes notify
their worker after the enclosing database transaction settles, including native
`set_task_monitor` writes. Deadlines crossed during a scan receive an immediate
follow-up scan. Work already overdue at scan start retains heartbeat recovery.
Each worker runs
independently and retains the existing atomic claims and execution checks.
The heartbeat interval still requests a recovery scan; it does not determine
the dispatch time of a known future deadline. Failed scans retry at that same
interval. Future timers do not hold idle work open, and standby, idle drain and
shutdown retain the coordinator's admission gates. During idle drain, expired
deadlines retry at the recovery interval while dispatch is paused; future
deadlines keep their original timer so a canceled drain does not delay them. External database writers
rely on the periodic recovery scan. Sparse cron searches reuse one parsed
expression and skip impossible UTC dates before localized formatting.

Keep relevant heartbeat extractions and their focused tests in `server/src/services/heartbeat/`.
Follow [Heartbeat execution boundaries](../rules/heartbeat-execution-boundaries.mdc)
for state lifetime, admission, recovery ownership, cleanup ordering, and verification.

Runtime-service coordination is in `server/src/services/heartbeat/runtime-services.ts`.
It validates service intents, starts configured services, records adapter-managed
services and primary URLs, and posts workspace-ready notices. Process registries
and leases stay in `workspace-runtime.ts`; the executor keeps release ordering in
its existing cleanup path. Public-path tests use real local service processes.

Instruction working-copy coordination is in
`server/src/services/heartbeat/instruction-working-copy.ts`. Its per-run controller
prepares copies, tracks save receipts, and coordinates warm-directory handoffs.
Live getters preserve updated copies and expose acquired reservations even if
preparation fails. The executor keeps release and environment-cleanup ordering;
a separate release closure defers cleanup failures without replacing run results.
See `tests/e2e/instruction-working-copy/README.md` for isolated browser acceptance.

Task assignment Markdown is rendered by `server/src/services/heartbeat/task-markdown.ts`.
`heartbeat.ts` re-exports it for existing callers. Keep prompt
formatting changes in the renderer and its tests, separate from run orchestration.

Task context assembly is in `server/src/services/heartbeat/task-context.ts`.
`prepareHeartbeatTaskContext` rebuilds prompt fields on the current run context:
continuation summaries, wake comments, task plans, communication guidance, and
full/compact assignment Markdown. It preserves quarantine and secret redaction
before computing turn-context revisions. The executor supplies the already-loaded
issue, session, and trust policy, and retains admission, resource ownership, and
cleanup. Public-path characterization tests are in
`server/src/__tests__/heartbeat-task-context.test.ts`; the workspace-bootstrap
browser fixture also checks the persisted prompt variants and description revision
from a real process adapter before completing its task.

Execution configuration is assembled in
`server/src/services/heartbeat/execution-configuration.ts`: workspace and issue
overrides, scoped credentials, managed AI identity, and runtime skill delivery.
The executor receives credential ownership and failure-redaction updates as soon
as they are available, so later setup failures still clean up acquired resources.
Busy-account deferral returns explicitly before session/workspace preparation.

During standing-instruction resolution, the gateway's [OpenTelemetry trace](observability.md)
separates the catalog transaction and its two reads from availability checks
and tool descriptor construction. The transaction span carries the number of
catalog entries and connections returned. With or without an OTLP endpoint,
native run preparation also buffers phase timings of 50 ms or longer, subject
to the existing per-run limits. At dispatch, the native executor queues these
timings for the [instance run log](run-log-events.md). The catalog counts are
trace attributes only.

On Cloud-managed sandbox connections, an ACPX platform check can defer runtime
preparation to the normal Runner launch. After the selected account completes
its provider hello probe or live API-key check, that specific deferred check is
informational. Authentication failures, unsupported platforms, other warnings,
and self-hosted or SSH runtime checks retain their status. A passed connection
test does not replace Runner package verification before execution.
Public-path tests are in `server/src/__tests__/heartbeat-execution-configuration.test.ts`.

Concurrent skill preparations join the company inventory refresh before taking
the version-cache lock. Each preparation then reads its actor's current skill
visibility under that lock. Snapshot materialization and the durable run version
pins stay in the same locked callback. Only the in-flight inventory work is
shared; completed refreshes and permission results are not cached.

Browser Use skill assignment first checks for an enabled, active Browser Use
connection in the run's company. With none, it skips full tool discovery.
With one, the existing task, tool-policy and credential-grant checks still apply.

Session preparation is in `server/src/services/heartbeat/session-preparation.ts`.
It selects fresh or resumable sessions from effective config and managed-account
identity, then resolves adapter session identity and compaction after workspace
preparation. Both phases keep their original ordering in `heartbeat.ts`; they
acquire no runtime resources. Public-path characterization tests live in
`server/src/__tests__/heartbeat-session-preparation.test.ts`.

Session compatibility uses effective workspace policy and settings. Generic issue
and project row timestamps do not reset a session. This includes the first
project-owned directory binding. Changes to effective execution configuration
still require a fresh session.

Run-log formatting is in `server/src/services/heartbeat/run-log.ts`. It bounds
stored event payloads, redacts and shortens log chunks, and caps stdout/stderr
excerpts. `run-output.ts` owns per-attempt log handles, current-user redaction,
output progress writes, live log delivery, and adapter event callbacks. The log
store remains service-scoped. Completion reads live excerpt getters so output
that arrives during finalization is retained. Existing public helpers and flush
interval constants remain available from `heartbeat.ts`.

Workspace preparation is in `server/src/services/heartbeat/workspaces.ts`. It
owns managed checkout materialization, workspace validation and reuse, referenced
project resolution, and session/workspace configuration freshness. Its
`createHeartbeatWorkspaceResolver(db)` factory binds the run workspace resolvers
to a service's database. The checkout single-flight map stays at module scope so
all service instances share in-flight materialization. Existing public helpers
and the workspace validation error class remain available from `heartbeat.ts`.
Keep workspace policy changes separate from scheduling and run execution changes.

Run preparation is in `server/src/services/heartbeat/run-preparation.ts`. It owns
issue and wake context, responsible-user resolution, routine environment snapshots,
skill mentions, adapter environment configuration, and MCP/tool access setup.
`createHeartbeatRunPreparation(db)` binds the context loaders to a service's database
without doing database work during construction. `heartbeat.ts` composes queue
dispatch with cancellation and execution, and re-exports the existing
public helpers and configuration-incomplete error class. Keep preparation policy
changes in this module and its tests.

Queued-comment display reads select only wake identity, queue state, typed comment
and interaction bindings, the displayed wait reason, and fresh-session flags.
They read only the queued run's runtime mode. Mutation locks retain complete
wake and run rows, so edits, ordering, interruption, and saved execution inputs
keep their existing write contract.

Wake-queue also handles automatic steering for a saved task comment when an
active session goal is working. It suppresses the assignee's comment wake after
the live runner acknowledges delivery. When the live command cannot deliver the
comment, the comment follows the route's normal wake rules.

The task composer offers Steer when the native session has an active provider
turn that accepts steering. Wake-queue locks the task and receipt for the click,
then locks and rereads the run after the provider acknowledges delivery. It
records the acknowledgement and removes the queued entry in one transaction.
If steering is unavailable or unsupported, the composer offers Interrupt.
Interrupt records the board user's intent,
requests cancellation, and delivers the saved queue through normal admission after
the previous execution stops. Preparation and cleanup can keep messages queued;
the action does not bypass Stop confirmation or execution gates.

Run retrieval and session state are in `server/src/services/heartbeat/run-state.ts`.
It owns bounded run projections, database encoding checks, task session reads and
writes, explicit resumes, session compaction, and usage/billing helpers.
`createHeartbeatRunState(db)` binds these operations without doing database work
during construction. The encoding-check cache belongs to each factory instance.
Queued-comment polling reads current issue control fields, the typed issue binding,
and the selected adapter type. Mutation and execution paths retain their full run reads.
Workspace-operation polling reads the current run access scope and typed workspace
binding, then applies the existing run and operation permission checks.
`heartbeat.ts` keeps run execution and re-exports the
existing public helpers. Keep session policy changes separate from run
orchestration changes.

Explicit continuation admission reads only task/comment identity and dispatch
evidence from the saved context. Its preflight reads the historical adapter type
and workspace sync receipt. The coordinator and run locks retain their order.
The locked reread retains the complete Runner profile because suspended-session
and quarantined-cleanup proofs parse the exact saved execution input. Other run
and dispatch paths retain their existing reads.

Measure these two admission queries with
`pnpm --filter @paperclipai/server exec tsx ../scripts/benchmark-continuation-run-reads.ts --baseline-ref=<pre-fix-commit>`.
The synthetic PostgreSQL fixture compares the admission result and reports exact
text-format DataRow frame bytes, SQL samples, and execution plans. It excludes
TLS and protocol metadata. To use an isolated external database, set
`PAPERCLIP_CONTINUATION_BENCHMARK_DATABASE_URL` to a disposable database ending
in `_test`. The harness applies migrations there and adds synthetic fixtures.

Continuation history reads select completed tool receipts and the typed
conversation/workspace recovery fields used to choose the prior terminal run.
Every completed receipt keeps its full result. Receipt order, company/agent/task
scope, and the complete retained history stay unchanged. Saved results remain
available to detail, recovery, and execution paths.
Use `pnpm --filter @paperclipai/server exec tsx ../scripts/benchmark-continuation-history.ts --baseline-ref=<pre-fix-commit>`
to compare generated SQL, complete continuation envelopes, and DataRow bytes.
The benchmark includes a large required-receipt control. Its external database
option is `PAPERCLIP_CONTINUATION_HISTORY_BENCHMARK_DATABASE_URL`, with the same
disposable `_test` database restriction.

Retry scheduling is in `server/src/services/heartbeat/retries.ts`. It owns bounded
retry schedules, connection and workspace contention deferrals, shared-workspace
holder checks, due retry promotion, and retry-now requests. `createHeartbeatRetries`
binds these operations to the service database and explicit lifecycle callbacks
without doing work during construction. `heartbeat.ts` supplies status writes,
run events, issue-lock release, plan-resume reporting, and worktree cutoffs. It
re-exports the existing retry helpers and workspace-busy error class. Keep retry
policy changes separate from this extraction.

Restart recovery and lease cleanup are in `server/src/services/heartbeat/recovery.ts`.
It owns hot-restart snapshots and adoption, native restart recovery, shutdown
draining, orphaned-run reaping, and active/pending-cleanup lease sweeps.
`createHeartbeatRecovery` binds the service database and explicit lifecycle
callbacks without starting work. The service supplies its shutdown flag callback
and shared execution sets so separate service instances keep the same ownership
and shutdown barriers. Cleanup single-flight state stays at module scope.
Keep recovery policy changes separate from retry scheduling and execution changes.

Heartbeat coordinates wakeup dispatch, queued-run claims, daily heartbeat caps,
concurrency and priority checks, timer admission, and native status wake intents
in `server/src/services/heartbeat/queue.ts`. The wake-queue module owns the
company and issue lock, the admission transaction, and the handoff after commit
for both fresh task runs and wakes arriving behind an active execution. Wake-queue
checks conversation eligibility before locking the task. The locked task supplies
the attribution fields used to select the responsible user for a fresh run.
Wake-queue reads recovery state inside the admission transaction. It checks
continuation eligibility before allowing a wake to join active work, then
settles any explicit continuation before allowing a fresh run. Wake-queue
saves blocked comments in the admission transaction and updates the same receipt
if its retry is still blocked. Heartbeat uses the same transaction for its other
eligibility gates and specialized receipt handling. Wake-queue selects eligible
saved comment receipts in request order and binds them to the new run. Chat authorization and its admission callback run in
the same transaction. Authorization contention defers the wake and rolls back
without publishing buffered effects.
`createHeartbeatQueue` binds these operations without querying or starting work.
The service supplies lifecycle effects, execution callbacks, worktree gates, and
its process-wide execution and wakeup promise sets. Forwarding callbacks preserve
construction order for retry and recovery services. Keep queue policy changes
separate from this extraction and from adapter execution changes.

Run lifecycle handling is in `server/src/services/heartbeat/run-lifecycle.ts`.
It owns status transitions, run events and progress, liveness classification,
completion handoffs, issue-comment finalization, and runtime/cost settlement.
`createHeartbeatLifecycle` binds the database and explicit reporting, recovery,
and wakeup callbacks without starting work. The service supplies terminal
reporting and forwarding callbacks preserve construction order for the other
heartbeat modules. Existing public helpers remain re-exported by `heartbeat.ts`.
Keep lifecycle policy changes separate from this extraction and adapter execution.

Run cancellation and cleanup are in `server/src/services/heartbeat/run-control.ts`.
It owns Stop, agent and budget cancellation, environment lease release, and
resumption of saved comments after execution stops. `createHeartbeatRunControl`
binds the database, lifecycle and admission callbacks, and shared executor
barriers without starting work. The service retains the process-wide execution
and cancellation maps so scheduler and route instances observe the same owners.
Forwarding callbacks preserve construction order for budget, retry, recovery,
and queue services. Existing public helpers remain re-exported by `heartbeat.ts`.
Keep cancellation policy changes separate from this extraction and execution.

An operator Stop during preparation can settle before any adapter starts. The
preparation owner records `executionCancellation.state = acknowledged` only after
it unwinds and the retained dispatch, process, session, event and lease evidence confirms
that provider work never started. A terminal run status alone is not this proof.
The locked run must have no `budgetDispatch.handedOffAt` marker. The dispatch gate
writes that marker before adapter entry, so a missing invocation event or an old
owner's local flag cannot prove that dispatch never occurred.
The task page shows a confirmed operator Stop as Stopped and accepts a new message
through normal admission. Stop does not automatically restart the task. Recovery
holds, approvals, budget limits and uncertain termination keep their own gates.
The receipt's `preparation_settled` proof identifies that evidence path. Both page
projections read the same bounded evidence and require that proof; an acknowledged
receipt from a different path does not clear the preparation failure notice.
Only a user's operator Stop gets this acknowledgement and clears an obsolete
automatic-recovery marker. A system cancellation keeps its existing recovery
delivery metadata, so saved comments and continuation intents still reach admission.

The control plane can also cancel a run that is still waiting and was never
claimed. An example is a scheduled retry that is cancelled when its task moves to
backlog. This run has no actions with an unknown outcome. If the run has
`errorCode = cancelled`, an expected system `control_plane` cancellation, and none
of the retained execution evidence that the dispatch-gate cancellations also check
(start time, stage, process, controller, session, lease, finalization or execution
events), it does not create a reconciliation hold. A retry also continues its
chain. Terminalization records a reconciliation hold on a predecessor whose
outcome is unknown, and the scheduler does not retry such a run. So the retry is
exempt only when its predecessor still exists and has no such hold that is
effective or was superseded. A retry whose predecessor row was deleted keeps the
hold. Workspace-wait retries keep their own proof. A hold that an earlier
release recorded for such a run no longer blocks execution, so the next wake or
Retry starts normally. The failure-retry count of the chain does not change this,
because the cancelled run did not make an attempt.

Scheduling is in `server/src/services/heartbeat/scheduling.ts`. It owns timer
ticks, issue-monitor claims and dispatch, exhausted-monitor recovery, and
session-goal recovery. `createHeartbeatScheduling` binds explicit dependencies
without querying or starting timers. Queue admission, heartbeat policy parsing,
and atomic timer claims stay in `queue.ts`; the service supplies those operations
and the current scheduling-suppression and worktree-cutoff callbacks. Monitor
claims remain database-scoped so separate scheduler instances cannot dispatch
the same claim. The public heartbeat methods keep their existing signatures.
Keep scheduling policy changes separate from this extraction and execution.

Run completion is in `server/src/services/heartbeat/run-completion.ts`.
`createHeartbeatRunCompletion` binds terminal result persistence, accounting,
response presentation, task-session updates, and execution/setup failure handling.
The executor calls these handlers from the original try/catch boundaries. It
retains native recovery exceptions, dispatch ownership, and the outer cleanup.
Completion reads the shared Stop barriers, uses live output getters, and reports
trace finalization immediately so a later error cannot lose cleanup state.
Existing public failure helpers remain re-exported by `heartbeat.ts`.
Keep completion policy changes separate from this extraction and dispatch.

Runtime selection is in `server/src/services/heartbeat/runtime-selection.ts`.
`selectHeartbeatRuntime` constructs or restores native execution inputs, selects
completion contracts and sessions, and persists native or legacy runtime choices.
Native selection retains the row lock that serializes it with cancellation and
controller lease renewal. The executor receives an explicit selection result;
lifecycle and ownership callbacks update its teardown state immediately, including
when preparation later throws. Public sandbox lifecycle and model fallback helpers
remain re-exported by `heartbeat.ts`.

Environment selection is in `server/src/services/heartbeat/environment-selection.ts`.
`selectHeartbeatEnvironment` resolves environment policy and workspace reuse,
including immutable native recovery bindings, managed sandbox enforcement, and
Kubernetes provisioning. It validates native chat isolation and checks shared
workspace contention before acquisition. It can defer a sandbox run or add a
concurrency note to the task context. The executor retains lease ownership,
dispatch gates, and terminal cleanup.

Workspace preparation is in `server/src/services/heartbeat/workspace-preparation.ts`.
`prepareHeartbeatWorkspace` resolves and provisions the workspace, persists its
metadata and issue binding, then acquires and realizes the execution environment.
It preserves the immutable workspace binding used by native recovery and records
preparation spans even when acquisition or realization fails. The executor retains
dispatch gates and terminal lease cleanup. Persistence
failures still clean newly created workspace artifacts before propagating.

Runtime execution is in `server/src/services/heartbeat/runtime-execution.ts`.
`executeHeartbeatRuntime` dispatches a prepared native session or legacy adapter,
captures usage, finalizes workspace operations, and releases gateway tokens and
instruction copies. The executor supplies the atomic dispatch gate and retains
admission, terminal run status, retry handling, and outer lease cleanup. An explicit
dispatch result preserves early cancellation returns; ownership callbacks update
teardown state before errors propagate. Instruction getters retain updates made
during provider execution. Keep policy changes separate from this extraction.

<a name="source-doc-heartbeat-internals--investigating-polling-load"></a>

#### Investigating polling load

Deferred-message recovery reads run admission fields before calling the release
policy. The release coordinator reads authentication evidence and then refreshes
completion identity after post-commit effects. These checks do not load stored
prompts, Runner profiles, or output excerpts. Full execution and detail reads
retain those fields. Queue cadence, delivery admission, and cleanup ownership
remain unchanged.

Runtime progress updates recheck the persisted run status before publication.
This check selects only the run ID, company ID, agent ID, and status through
`createHeartbeatRunState().getRunStatus`. It does not fetch prompts, runner
configuration, or provider results. Keep this read fresh so terminal or deleted
runs cannot publish late progress from an old executor snapshot.

Native event and retry-exhaustion ingestion lock the run row to verify its
company and agent bindings. That lock reads only those two fields. Sequence
allocation, replay checks, and event insertion remain in the same transaction.

Sandbox-provider driver lookup filters plugin manifests by driver key and kind
in Postgres before returning rows. Install order, status and worker checks still
select the provider. Each lookup reads current registry state without a cache.

Run-to-issue links authorize through `getRunReadAccess`, which reads only the run
ID, company ID, scope kind, and issue ID. The existing visibility policy then
filters linked issues without loading the run's prompt, output, or result.

Run the deterministic native event replay with the normal server test runner:

```sh
pnpm --filter @paperclipai/server exec vitest run src/__tests__/native-observer-replay.test.ts
```

The test uses disposable PostgreSQL and the production event persistence and
authenticated WebSocket paths. Its `OBSERVER_REPLAY` JSON line follows the
existing benchmark stdout convention. Each case records the measured interval,
active viewers and subscribers, polling cadence and actual read offsets, timing,
query counts, and event/log/delivery/duplicate-replay assertions. Push-only cases
mark polling as not applicable. Subscriber counts include one diagnostic listener
that checks duplicate publication synchronously and does no database work.
The polling fixture reads the production replay
port; it does not model the full browser query graph. Query counts include
Drizzle statement attempts on the measured connections, including authorization,
duplicate replay, and separately counted delivery-time visibility proof reads.
Seed, handshake, post-interval proof reads, and driver SQL are outside that count.

`interval.workMs` stops after event ingestion, delivery, duplicate replay, and
visibility proofs. Performance comparisons use this elapsed time. The separate
`interval.wallMs` includes the minimum observation window and polling drain, so
that deliberate wait cannot hide work-time differences. Polling cases wait for
two completed read batches with a bounded deadline before stopping observation.
The `slow-first-poll` regression delays its first batch until 100 ms after work
completion and still requires two completed real reads per viewer. That injected
delay is explicit in the polling evidence and comparison matching rules.

Every viewer-sensitive case names its zero-viewer control. The report shows a
matched push pair, unmatched viewer-count and polling pairs, and explicit
observation-load experiments. Unmatched pairs have no timing ratio. A different
fixture or observer churn stays unmatched even in an observation experiment.
These local diagnostics do not establish hosted latency or provider performance.
The output is test evidence; there is no product API or dashboard consumer to
migrate. Keep future fields additive and check the schema and comparison status
before interpreting timings.

The company heartbeat-run and live-run lists load secret registries in one
company-scoped query per response. Registry reads project only
`paperclipSecretRedactions` from the run context. They do not load the full
prompt/context JSON. Decrypted values live only for that request and each run
uses its own registry.

Hidden browser tabs suspend the company live-events connection and transcript
log reads. Returning to a visible tab refreshes active queries once and resumes
transcript reads from their retained offsets. A queued live-event invalidation
that flushes after the tab hides marks data stale without starting a refetch.

Live-event delivery and workspace-operation run checks select only the stored
company, run scope, and task binding. Event-list access also selects the run ID.
These checks do not load run context, runner configuration, results, or output.
Every delivery and request still checks current permissions. Grant revocation,
deleted tasks, missing runs, and cross-company run IDs remain fail-closed.
The developer-server health poll also stops in hidden tabs.

Workspace detail responses return stored metadata and runtime service information
without inspecting Git, resolving delivery PRs, or reconciling remote storage.
This also keeps operation-history reads, login handoffs, runtime controls and
metadata updates from inspecting storage through their common workspace lookup.
Delivery state stays `unknown` on these reads. Explicit close-readiness and final
cleanup validation still inspect current Git state; neither uses a display result
to authorize removal.

The terminal-workspace reaper uses the database work coordinator. Startup scans
recover existing workspace rows in bounded pages. The first readiness sweep
defers the new remote delivery-proof checks while preserving candidate deadlines;
later scheduled work performs them. GitHub latency does not block readiness
through this path. Issue status and tree changes,
workspace lifecycle writes, finalization receipts, and pull-request work-product writes signal work on
their transaction before writing. The coordinator wakes after the outer
transaction settles and holds idle admission while writes or cleanup are active.
Empty and nonterminal-only lanes have no recurring timer or query. Terminal trees
schedule their actual cooldown deadline; unresolved delivery or cleanup eligibility
is checked again after five minutes. Providers that explicitly declare
`supportsMergeAncestry: false` use the latest successful finalization receipt as a
candidate HEAD. Core checks GitHub before inspecting storage: the exact HEAD must
be an ancestor of the intended destination tip, or an associated merged PR must
have that exact final HEAD and destination, with its integration commit still
reachable from the destination. Recorded PR work products are optional lookup
hints. This supports squash merges without equating the squash commit with the
original workspace commit.

Preparation captures the resolved destination branch when the provider supports
it. Cleanup never silently adopts a changed project source or today's default
branch for an ambiguous old workspace. Missing receipts or destinations park the
workspace; finalization, workspace, issue, provider and work-product changes and
startup reconsider it. A known commit awaiting delivery, or an unavailable remote
lookup, keeps a five-minute remote-only retry. GitHub merges have no guaranteed
local ingress for this lane, so this concrete unresolved delivery obligation can
keep the worker scheduled until delivery is proved. There is no new polling loop.
Background GitHub delivery checks use the source project's explicit GitHub
authorization, with the same consent checks as provider inspection and removal.
The stored source must still match the workspace repository. Each proof, including
the final removal check, revalidates the selected grant, project access and trust.
Public sources use anonymous access; missing or revoked private-source consent
retains storage without falling back to another identity. No task identity is borrowed.

Only positive delivery evidence triggers a fresh storage inspection. The actual
HEAD and branch must match the receipt. Cleanup revalidates delivery after its
last inspection before recording removal intent. A provider can opt into
`recoveryPullRequestVersion: 1` to receive one specific PR number and original
HEAD for recovery checks. A merged PR alone does not prove that the original
commit remains recoverable after source-branch deletion. The provider must
independently prove recovery of that exact commit and reject any local data.
Missing capability declarations preserve existing provider protocols.
Nonterminal trees, cooldowns, and active runs are checked before Git. The worker
shares readiness across compatible rows within a bounded page. Each row retains
its own task and delivery assessment. Scoped task/workspace hints invalidate
backoff; changed tree or workspace revisions invalidate it too. Deadline selection
reuses task trees read by those pages without a separate full-inventory query.
Commits during a paged rotation request another bounded rotation so changes behind
its cursor are recovered.
The backoff retains at most 256 candidates and only applies to the background
worker. Final cleanup still checks the current task tree,
delivery evidence, ownership, lifecycle generation, and Git state under the
existing cleanup locks.

These wakes cover the owning `createDb` scope in this server process. Direct SQL
and other server processes require startup recovery. Local deadlines do not
establish external wake-alarm coverage or whole-instance sleep safety. The local
sleep inventory blocks host suspension until bounded recovery succeeds. Cooldown
eligibility is an earliest allowed cleanup time; passive retained directories can
wait for the next wake, when startup restores their rows. Existing idle-sleep
blockers and cleanup admission holds remain authoritative.

The connection-health sweep selects only due IDs in SQL before applying its
limit. Legacy `paperclip_plugin` placeholder connections are excluded: their
tools run in plugin workers and do not have remote MCP endpoints. These rows
remain available; the sweep does not disable or delete plugin connections.

When investigating an overloaded instance, distinguish request amplification
from stored configuration problems. Verify connection transport and endpoint
fields before disabling a connection. Verify workspace ownership, active runs,
Git state, and runtime-service readiness before closing a workspace. A missing
URL or old workspace timestamp alone does not prove that a row is disposable.

<a name="source-doc-heartbeat-internals--budget-accounting-performance"></a>

#### Budget accounting performance

Budget admission and settlement share the company accounting lock. They evaluate
only the company, responsible agent, and applicable project. Running usage is an
internal exposure projection, not a provisional ledger charge. Cancellation and
lifecycle effects run through the delivery coordinator after accounting commits.

The final provider gate commits a dispatch claim before entering provider code.
The reservation and native recovery lease generation fence duplicate handoffs;
neither provider startup nor termination holds the company accounting lock.
After accounting commits, a short ownership transaction rechecks the current
task/run fences and covers the synchronous adapter handoff. It commits without
awaiting provider bootstrap, results, or finalization.
Hosted browser operations retain their own hold and admitted project in existing
run metadata. Unknown provider outcomes retain that capacity until accounting
establishes the charge. Browser holds are separate from their parent run's usage.
Unfinished uncapped browsers and legacy rows without a reliable exposure record
remain unknown usage when a new budget is introduced. The existing unpriced-usage
policy controls admission until their terminal charge is known.

Use a disposable real PostgreSQL database to compare cost evaluation and complete admission:

```sh
pnpm --filter @paperclipai/server exec tsx ../scripts/benchmark-budget-enforcement.ts --baseline-ref=6c9b87d0922f1ebfc43e8b0c36889ac5ba7b9837 > /tmp/budget-forward.json
pnpm --filter @paperclipai/server exec tsx ../scripts/benchmark-budget-enforcement.ts --baseline-ref=6c9b87d0922f1ebfc43e8b0c36889ac5ba7b9837 --reverse > /tmp/budget-reverse.json
```

The cost comparison keeps one company policy and no active runs while adding 0,
17, and 1,000 unrelated idle agents. It records 20 warm samples, SQL statement counts,
company accounting locks, agent reads, and an `EXPLAIN (ANALYZE, BUFFERS)` plan.
It asserts unchanged agent state and no agent reads in the new evaluation path.
The harness also measures reservation, the final ownership gate, and an immediate
offline provider result with one responsible agent and one active operation. It
records transaction counts and asserts no reads of unrelated agents. Baseline
service, lifecycle, reservation, and dispatch modules come from the supplied Git
revision.
Provider inference, network latency, stop acknowledgement, and hosted database
latency need separate measurements. Do not run this benchmark beside test suites
or builds when reporting timing results.

<a name="source-doc-heartbeat-internals--public-mcp-and-dot-event-delivery"></a>

#### Public MCP and Dot event delivery

Public MCP task events and Dot mailbox events use separate topics in the shared
transaction-aware delivery coordinator. They no longer scan SQL every two seconds.
An enabled subscription without new events or unfinished deliveries is quiet,
including when delivery history remains in the database.

| Obligation | Source and wake path |
| --- | --- |
| Task status, comments, documents, prototype work | Existing activity rows; issue activity writes in `persistActivity`, the activity service, and wake recovery notify before their transaction commits |
| Dot task follow-up discovery | Existing comments and assignments; `insertIssueComment` centralizes committed comment notifications, and assignment acceptance wakes the scanner |
| Dot mailbox delivery | Existing mailbox rows; native broker events, explicit challenges, fencing, follow-up publication/consumption, and subscription reconnection notify through their owning transactions |
| Subscription creation, renewal, removal | The subscription transaction wakes its worker; renewal can recover unreceived Dot assignment references |
| Feature disable/reenable | The experimental settings transaction wakes both workers; disabled workers remain quiet until another change |
| Delivery retries and abandoned claims | Existing `mcp_event_deliveries.next_attempt_at` drives the next deadline, reconstructed on startup |
| Admission and old subscription cleanup | Opportunistic on startup and subsequent enabled sweeps; expiry remains enforced on use |

The scanner preserves durable delivery receipts instead of advancing a timestamp
cursor that could skip a late commit. Subscription scans use pages of 20; full source/delivery batches schedule another
sweep until caught up. Subscription creation, refresh, and removal target their
subscription ID (or the shared Dot binding for reconnect mailbox entries). Issue
activity targets its task; comment discovery targets its company; mailbox and
assignment changes target their Dot binding. Delivery retries do not rescan
unchanged subscriptions. Only startup and instance-wide settings changes request
a full scan. Settings changes retain an explicit wildcard when a transaction also
contains scoped hints. A fresh request or failed sweep survives warm standby and
idle drain; skipped dispatch never marks it complete. Shutdown stops admission of
new batches and waits for the current bounded webhook attempt to settle.

Automatic Dot readiness challenges are issued once for a connected subscription.
A pending or expired challenge does not imply periodic renewal; an explicit retest
creates and signals another challenge. The worker keeps the existing challenge and
authorization checks. No schema, OAuth, or webhook contract changes are required.

Notifications require supported writers in the same live server/database scope.
Independent SQL writers and separate live server replicas do not wake this process;
startup reconstructs their durable records, but continuous multi-writer discovery
would require an ingress or notification contract before removing its backstop.
The host sleep-safety checks remain conservative for MCP/Dot state. These retry
deadlines are not yet exported to Paperclip Cloud's scheduled-wake contract.

`events-work.test.ts` exercises real PostgreSQL commits, rollback, startup/drain,
retry restoration, producer reactivation, large batches, and SQL/network quiet.
When embedded PostgreSQL is unavailable, use separate disposable databases ending
in `_test` for `PAPERCLIP_MCP_SLEEP_TEST_DATABASE_URL`,
`PAPERCLIP_PUBLIC_MCP_TEST_DATABASE_URL`, and
`PAPERCLIP_DOT_RUNNER_TEST_DATABASE_URL`. The interaction-service regression suite
also accepts `PAPERCLIP_INTERACTIONS_TEST_DATABASE_URL`. The suites migrate and write to those
URLs; the sleep suite truncates company data between tests.

<a name="source-doc-heartbeat-internals--setup-token-cleanup-retries"></a>

#### Setup-token cleanup retries

The setup-token cleanup worker removes reapable login records. A record with no
provider lease is removed without a call to the lease provider. A failed cleanup
keeps the record and logs the error class and code of the failure and its
causes, never the error message. Consecutive failed sweeps back off from 30
seconds to 30 minutes through the shared delivery scheduler, and a successful
sweep resets the delay. The configured cleanup interval stays the minimum delay.
The backoff applies to the whole setup-token cleanup worker, so new cleanup can
wait behind a failing provider. The failure count resets on restart; the
retained database rows rebuild the cleanup obligation. No timer remains once the
durable schedule has no pending cleanup or future expiry.

---

<a name="source-doc-manual-e2e-private-evidence"></a>

## Restricted evidence for manual AWS E2E runs

来源 `doc/manual-e2e-private-evidence.md`

<a name="source-doc-manual-e2e-private-evidence--restricted-evidence-for-manual-aws-e2e-runs"></a>

### Restricted evidence for manual AWS E2E runs

The manual AWS workflow has a separate restricted evidence route. It uses the
existing private-history bucket, protected environments, OIDC role and bounded
archive transfer. It does not change the scheduled private-history lane.

GitHub Actions artifacts in a public repository are readable by repository
readers. They are not an organization-private evidence store. The restricted
route never uploads raw cell evidence or a merged report to Actions, S3 public
history, or Pages. This stays true on setup failure, launcher failure and report
failure. Previously staged files do not enable a public fallback.

<a name="source-doc-manual-e2e-private-evidence--supported-selections"></a>

#### Supported selections

An approved original run selects at most **eight** distinct execution IDs from
one fixed registry of the frozen 244 chat scenarios. All use profile
`runner-opencode` and environment `local`. The 242 catalog tasks retain their
exact `area.case` IDs. The two standalone scenarios retain their existing task
IDs: `tasks.create-backlog` maps to
`chat-features.runner-opencode.local.create-backlog`, and
`tasks.delegate-announcement` maps to
`chat-features.runner-opencode.local.delegate-announcement`. The dotted task
aliases are not registered. The exact registry is in
`tests/runner-e2e/manual-private-retention.ts`.

These IDs require the reviewed AWS Fleet route. Broad chat suites, mixed
unsupported IDs, reruns and runs without dispatch authority fail closed. All chat-feature IDs
are classified as restricted by trusted code. A target descriptor cannot opt out.
Other manual selections keep the existing Actions route only after a trusted
per-cell check confirms that the actual selected execution is not restricted.
Selector whitespace and exclusivity follow the catalog producer.

The registry size does not increase the per-run limit or the eight fixed report
read slots. Classification, cell binding, every approval row and session policy
reject a private selection larger than eight before actionable outputs or archive
credentials. Generic nonprivate catalog selection retains its existing semantics.

A registered ID is not a claim of feature readiness or permission to run it.
Each target still needs the exact reviewed producer contracts, matching helper
bytes, declared private inputs, fresh source fingerprints, an available original
attempt and an allowlisted manual dispatch. Earlier accepted target branches do not
acquire these bytes automatically. Running jobs keep their pinned
sources. No retained grade or historical qualification transfers to a new target.

The private cell report contract binds the installed pinned Playwright producer
and the selected cell before it accepts canonical static trace files. Default
cell evidence keeps its existing unknown-carrier rules. Excluded installed build
staging is outside the evidence tree; unknown carriers inside standard evidence
paths still fail. A target with stronger ZIP or embedded-report scanning must
retain those checks when it adapts this contract. Installed-target identities
and runtime evidence remain separate from source-preparation metadata.

<a name="source-doc-manual-e2e-private-evidence--deployment-and-operator-gates"></a>

#### Deployment and operator gates

This source change alone does not configure a role, bucket, environment, target,
or run. Before a supported run, the operator must:

1. Deploy this workflow and its helpers together on the protected default branch.
2. Keep the existing numeric actor allowlist and protected default-branch checks.
3. Keep `runner-e2e-private-paid` and `runner-e2e-private-history` restricted to
   the default branch.
4. Provide the existing private-history role ARN, AWS region and bucket variables
   in those environments. The existing role must support the existing bounded
   prefix and bucket-policy, ownership, public-access and retention reads.
5. Use a compatible target. Its private handoff and policy modules must match
   the workflow implementation byte for byte. Earlier target branches do not
   gain this protocol automatically.

<a name="source-doc-manual-e2e-private-evidence--dispatch-authority"></a>

##### Dispatch authority

In `runner-full-stack-e2e.yml`, the manual run itself authorizes its private
evidence. There is no separate per-run approval record. Trusted code in
`tests/runner-e2e/manual-dispatch-authority.ts` admits a cell only when all of
these are true:

- The event is `workflow_dispatch` of this workflow on the default branch, with
  the `manual` cadence. Scheduled and bounded-cadence runs never qualify.
- The run is on attempt `1`. A rerun does not inherit authority.
- The dispatching actor is in `RUNNER_E2E_ALLOWED_ACTOR_IDS`, the event sender is
  that actor, and the triggering actor is the same person.
- The trusted cell selection equals the dispatch's own `id` input.

The authority binds the workflow SHA, the target SHA resolved by the authorize
job, the run ID and the cells. The dispatcher chooses and vouches for the target
branch, so its launcher digest is recorded in the private identity instead of
compared with a separately approved digest. Classification still happens before
the protected job, and a failed check still stops before target dependency
setup, archive credentials, model credentials or fixture secrets. The per-run
limit of eight cells is unchanged.

<a name="source-doc-manual-e2e-private-evidence--stored-approval-records"></a>

##### Stored approval records

The TestOps catalog case workflow still passes a protected approval record as
`MANUAL_PRIVATE_APPROVALS_JSON`. That record has this closed shape (all values
below are placeholders):

```json
{
  "version": 1,
  "approvals": [{
    "workflowSha": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "targetSha": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "runId": "123456789",
    "attempt": "1",
    "executionIds": ["chat-features.runner-opencode.local.activity.agent-feedback"],
    "protocol": "paperclip.manual-private-evidence/v1",
    "launchSha256": "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc"
  }]
}
```

<a name="source-doc-manual-e2e-private-evidence--trust-and-credential-lifetime"></a>

#### Trust and credential lifetime

The workflow checks out its own immutable `github.sha` into a separate directory.
It prepares pinned publication dependencies with `--ignore-scripts` and a
separate store before archive credentials. Transfers use that checkout's
absolute helper, tsx and archive-script paths. They do not load the target's
node_modules or an ambient Node loader. The target executes only after the
evidence authority and private-storage preflight pass.

The AWS action returns session credentials as step outputs, not job-wide
environment exports. Only trusted preflight and transfer steps receive those
outputs. Transfers require an explicit complete session and disable EC2 metadata
fallback. A failed or expired session fails retention. It never enables an
Actions upload. Exact-key session policies limit the intended transfer calls. Each current cell
uses its own two-object read session; the report writer uses a separate session.
Every generated policy is checked against the 2,048-character STS limit before
the credential action. No wildcard object access is added.

This is **operator-approved target execution**, not a sandbox for malicious
source. The protected job has OIDC permission. Its target launcher can inherit
the GitHub OIDC request environment, and the existing harness copies its process
environment into server/native children. A target that can request a new OIDC
session may re-assume the role. An inline session policy does not prevent that.
Reviewers must approve the complete exact target, not just its evidence flag.
This change does not alter IAM, OIDC trust, host roles or credential duration.

<a name="source-doc-manual-e2e-private-evidence--evidence-and-failure-rules"></a>

#### Evidence and failure rules

The launcher keeps its ordinary standard evidence in an owned temporary root.
It preserves the original framework result before launcher result updates. It
also seals final packaged results after cleanup and campaign finalization.
The transfer validates exact file inventories and hashes before archiving.
It excludes instance databases, workspaces, credential registries, auth files,
raw capture directories and arbitrary files outside the standard evidence scope.
Free-form launcher console capture is not an approved retained carrier.

The existing credential scanners and PASS PNG, HTML, blob and snapshot checks
still apply. Original text, ZIP and media bytes receive those scans before
retention. Raw and encoded registered roots and provider-shaped names are also
rejected from original paths and inventories. Unknown extensions and SVG files
that the ordinary packager does not inspect cannot become complete originals.
Files cannot be silently dropped to meet a bound. Credential contamination,
unsupported carriers or a changed inventory stop the transfer. Missing required
PASS files still convert the attempt to infrastructure FAIL. The private inventory
retains all safe available originals and records `requiredEvidenceComplete: false`
and the exact missing list. Its `complete` field means the available file inventory
is complete; it does not certify PASS evidence completeness. Failed framework
attempts do not claim that PASS evidence checks ran. No file is synthesized and
no secret-bearing original is uploaded just because the bucket is private.

The existing archive bounds remain unchanged: at most 256 MiB of source files,
4,097 archive entries and 264 MiB transferred archive bytes. Duplicated original
and packaged files count toward those bounds. A run that exceeds a bound does
not have complete retained evidence and needs an explicit disposition.

Private objects use immutable conditional puts and version receipts under
`runner-e2e-private/bounded-v1/campaigns/gha-RUN_ID-1/`. Each cell has a hash-derived
object name. The report reads only the approved current cells and verifies each
archive against its retained transfer digest. Fresh merged HTML, blob, normalized output and report logs receive a final
standard-file scan and sealed inventory with the actual current report-step
credential roots, including its explicit AWS session. The report uses the same
raw, encoded-root and provider-shape checks before transfer. It retains the
scanned report in the same restricted store. A report error stays a report
error; retention does not change its grade or manufacture a public page.

Authenticated retrieval uses the existing private-history operator machinery
and approved bucket access. This PR does not grant a reader role or perform an
upload. Actual deployment, environment approval, compatible target fingerprints,
private storage access and one exact run approval remain operational gates.
