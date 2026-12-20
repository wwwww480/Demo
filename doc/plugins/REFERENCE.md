# Plugin design and examples

**第 1 部分** · [第 2 部分](REFERENCE-2.md)

- [Agent runtime synchronization](#source-doc-plugins-agent-runtime-sync)
- [Plugins supplied by an application distribution](#source-doc-plugins-distribution-plugins)
- [Local Plugin Development](#source-doc-plugins-local-plugin-development)
- [Plugin Authoring Guide](#source-doc-plugins-plugin-authoring-guide)
- [Environment task API](#source-doc-plugins-plugin-environment-tasks)
- [Plugin Runner execution](#source-doc-plugins-plugin-runner-execution)
- [Paperclip Plugin System Specification](#source-doc-plugins-plugin-spec)
- [Sandbox provider capability contract](#source-doc-plugins-sandbox-provider-capabilities)

<a name="source-doc-plugins-agent-runtime-sync"></a>

## Agent runtime synchronization

来源 `doc/plugins/AGENT_RUNTIME_SYNC.md`

<a name="source-doc-plugins-agent-runtime-sync--agent-runtime-synchronization"></a>

### Agent runtime synchronization

Plugins can opt into committed agent runtime changes with
`resourceLifecycle: ["agent_runtime"]` and `events.subscribe`.
Implement `onResourceLifecycle` and handle `update` and `delete`.
Existing agent and project subscriptions do not receive this new resource type.
Manual inbox reads retain both legacy streams regardless of automatic subscriptions.
They include runtime events only when the manifest opts into `agent_runtime`.

An event contains company identity, agent identity in `resourceId`, a numeric
sequence serialized as `id`, and its action. It contains no file contents,
configuration, or credentials. Treat `id` as an opaque decimal revision, not a
JavaScript floating-point value. Delivery is at least once and ordered per agent.
Return `acknowledged` only after external effects finish. Return `retry` after an
unfinished operation, or `deferred` when configuration is missing. Startup,
plugin startup, and configuration changes recover unacknowledged work.

The host records configuration changes at the database mutation boundary. This
covers API saves, rollback, plugin writes, and background writers. No-op updates
and heartbeat accounting do not create runtime work. Instruction edits, file
deletions, restores, and run writeback use the file audit boundary. Pending hires
produce no update until approval. Returning to the ready lifecycle phase requests
synchronization after preparation or resume. Existing agents receive a one-time
baseline when the migration runs. Agent deletion leaves a durable delete event.

PostgreSQL notifications wake the existing durable dispatcher only after commit,
including writes through independent clients. Notifications carry no identifiers
or contents. The journal remains authoritative. The listener scans on connection
and reconnection so a dropped notification does not lose committed work. There
is no recurring empty-inbox poll. Existing retry deadlines still retry failed work.
A process opens one listener connection only after a ready plugin opts into
`agent_runtime`. The database connection must support session-level `LISTEN`;
transaction-mode poolers are not supported for this opt-in feature. Startup waits
for listener registration. It releases the listener after the last runtime
subscriber is disabled or removed. Legacy subscriptions keep process-local work signals.

A plugin that also has `agents.lifecycle.manage` can call
`ctx.agents.getRuntime(agentId, companyId)` from a company-scoped invocation.
Only the enabled, ready plugin selected in that agent's required lifecycle set
can read these inputs. The result supplies the latest runtime revision, the
normalized agent configuration, instruction root and entry filename, and that
plugin's own instance secrets. Instruction paths use the same managed-folder
recovery as the instruction reader. A missing or cross-company agent returns null.
The instruction root identifies host files that the trusted worker can package
through its existing filesystem access. This API grants no arbitrary path reads.
Never expose instance secrets through UI data, logs, plugin state, or agent files.

Use `ctx.agents.getRuntimeIdentity(agentId, companyId)` for freshness checks.
It returns only the revision, agent ID, company ID, status, lifecycle state and
version, and this plugin's current instance secrets. It uses the same ownership,
capability, and company checks as `getRuntime`. Each call reads current state;
it does not cache grants or secrets. It does not resolve instruction files,
company reporting relationships, skills, or connection assignments. Read the full
runtime once to obtain synchronization inputs, then use the identity reader to
fence effects against changes.

Re-read current state before external effects. A queued event can be older than
the returned revision. Fence stale revisions at the destination and use its
conditional writes. Current configuration is desired state, not a frozen run
snapshot or permission to change an active provider session. Execution admission
and provider activation keep their existing checks. The private transport consumer
is a separate integration.

Filesystem changes outside Paperclip's managed write APIs do not emit these
hooks. Filesystem publication and the database journal are not one filesystem
transaction. A failed managed write must be repaired through the same API before
claiming synchronization. Upstream repository detection remains owned by the
source integration.

Successful file saves record the current desired state. Identical retries and
already-applied deletions repair a missing journal event if a prior save published
bytes before its database transaction failed. Audit rows carry their runtime
revision, so repeated identical saves against that revision create no audit rows
or events. Later runtime changes invalidate that deduplication. The file API still
returns `changed: false` for identical content and keeps conditional-write checks.
Consumers can skip rewriting content whose hash already matches.

<a name="source-doc-plugins-agent-runtime-sync--skills"></a>

#### Skills

Migration 0348 invalidates referencing agents when installed skill content,
companion files, versions, source bindings, or identities change. Rename checks
both old and new keys. String selections, structured selections, and supported
legacy aliases are recognized. Unrelated agents and other companies receive no
content invalidation. Private-source bindings, membership, and privacy changes
invalidate only agents assigned skills from the affected sources. Project workspace
authorization-policy changes use the same boundary. Company policy
changes conservatively invalidate the company.
Source retry/lease bookkeeping and skill popularity counters do not emit changes.
Multi-skill source publication defers its skill invalidation until transaction
commit, after it acquires all skill rows. This avoids an agent-lock/skill-lock
cycle with concurrent version saves. Individual file edits retain immediate
journaling and their existing filesystem rollback behavior.

Assignment edits already use the configuration boundary. The runtime reader
returns selected skill entries with host source paths and immutable version IDs.
It uses the execution resolver, current agent access, the instance pin flag, and
legacy operational-skill rules. It performs no upstream refresh. The resolver can
rebuild an expired version cache from saved bytes. Slow materialization happens
outside the agent row lock. The reader rechecks ownership and revision afterward;
it retries concurrent changes three times and then returns a conflict.

Pinned assignments receive conservative content invalidations too. Their resolved
version and bytes stay pinned when pin support is enabled. Consumers can compare
versions or destination hashes and avoid rewriting unchanged trees. Task-only
skill mentions and a running task's saved version selection remain task-owned.

<a name="source-doc-plugins-agent-runtime-sync--standing-connection-assignments"></a>

#### Standing connection assignments

`getRuntime` also returns `connectionAssignments`: effective `publicMcp` and
`chatConnectors` feature switches, installed connections with `id`, `name`,
`transport`, `enabled`, and `status`, and active profile IDs. It includes both
company assignments and assignments for the requested agent. It excludes other
agents' assignments and has no credential values, grant details, or tool schemas.
The owning-plugin checks for the runtime reader apply to this field too.

Migration 0354 records committed changes to every stored field used by this
snapshot. Agent-targeted installation and profile binding edits invalidate only
their old and new target agents. Company-targeted assignments invalidate company
agent runtimes. Project, routine, issue, and gateway bindings are outside this
snapshot and do not invalidate it. Connection metadata, profile activation or
removal, and connector feature switches still use conservative company-wide
invalidation. Empty writes and changes to health bookkeeping do not. Multiple
assignment statements in one transaction coalesce to one update per agent.
Journal writes and their triggering changes commit or roll back together.
Company-wide invalidation remains synchronous: it locks eligible company agents
in order and journals one update per agent. Its work grows with company size;
there is no fanout ceiling or cross-transaction mutation quota.

The reader orders and deduplicates assignments. It rejects more than 512
connections or 128 active profiles with status 422 instead of returning a partial
snapshot. It rechecks the revision after reading assignments and skills, with the
same three-attempt conflict behavior described above.

Each delivery-service startup records one company baseline when an enabled
runtime subscriber becomes active. This covers feature overlays supplied at
process startup. It does not add a recurring scan. Plugins must compare desired
state and destination hashes before rewriting external files.

Standing assignments express desired state; they do not prove task-specific
authorization. Existing agent and skill invalidations still apply independently.

<a name="source-doc-plugins-agent-runtime-sync--tool-definitions-and-configuration"></a>

#### Tool definitions and configuration

Migration 0355 extends runtime invalidation to application and connection
configuration, catalog contents, profile entries, policies, and MCP gateways.
These changes use the same content-free journal, atomic commit behavior, and
transaction coalescing. Bulk discovery invalidates once per company per committed
chunk instead of once per tool. Unchanged rediscovery, health bookkeeping, and
trust-rule usage counters do not request preparation. Binding and installation
notifications retain the scoped recipients described above. Profile-entry changes
notify agents from the old and new profiles' standing bindings. Policies use
their old and new `agentId` and `agentIds` selectors, including their intersection
when both are set. Unscoped policies and company-bound profiles retain atomic
company fanout. Other definition changes still use conservative company-wide
fanout with the same documented company-size cost.

Profile entry mutations lock referenced applications, connections, and catalog
rows before the parent profile. They then change the entries and parent in one
transaction, using the reserved connection for validation and profile reads.
Profile replacement locks both old and new references before the parent. It
rechecks the reference set under the parent lock and retries up to three times
if a concurrent entry edit changes it. Continued churn returns a conflict.
Setup finalization and
catalog publication can run concurrently without acquiring these locks in the
opposite order. Policy reorder locks all affected policies in ID order and changes
their priorities in one statement so scoped agent locks are ordered across the
set. Connection removal locks the managed profile before deleting its entries in
the same transaction.

The bounded assignment snapshot remains the API described above. An invalidation
can advance its revision without changing its assignment fields. Consumers must
use their existing authorized readers for tool definitions and configuration.

<a name="source-doc-plugins-agent-runtime-sync--access-credentials-and-endpoints"></a>

#### Access, credentials, and endpoints

Migration 0356 adds connection grants, grant audiences and delegations, company
membership and permissions, secret bindings, chat/email endpoint configuration,
and referenced credential rotation or revocation. Vault configuration and status
changes invalidate companies whose connector credentials reference that vault.
Vault health checks, OAuth grant refresh leases, Vercel verification timestamps,
GitHub webhook health, and endpoint publication timestamps do not request work.
Credential identifiers, expiry, and repository access changes remain covered.
Events contain no credential values, phone numbers, or provider payloads.

Access changes conservatively invalidate eligible company agents because
responsible-user and task-time access can vary across runs. Agent secret bindings
instead invalidate their owning agent. Personal delegation creation, reassignment, and revocation invalidate only
their old and new target agents. Whole-grant revocation and membership cleanup
retain company invalidation. Unchanged grant audiences preserve their rows after
membership validation.

OAuth persistence and membership cleanup lock affected grants before connection
inputs and credential mutations. Each affected set is locked in ID order. Task
completion locks existing grants before assignment inputs. Permission-only saves
lock membership before replacing permissions, as role and status saves do.
Slack search refresh, callbacks, and disconnect lock only the subject's grants
before their connection. After locking the connection, they recheck the grants
without waiting. A newly discovered busy grant rolls back and retries before
provider work or credential persistence. Three failed attempts return a retryable
conflict. Each operation adds two grant queries, bounded to the subject and
connection. The existing connection lock still serializes provider refresh work.

Membership cleanup locks credential deletion candidates without waiting before
company agent locks. A busy credential rolls back the complete membership
transaction, including its membership and grant locks. All four cleanup entry
points re-read their state on retry, with at most three attempts. Company-access
changes process companies in ID order.

Personal delegation creation locks its grant, connection reference, and target
agent before insertion. Delegation revocation locks its grant and target before
deletion. Whole-grant and membership cleanup lock eligible company agents in ID
order before deleting scoped delegations. Static-key reconnect locks grants and connection inputs
before credential writes. Secret removal locks company agents in ID order before
cascading into bindings. Plugin instance secrets cannot use ordinary bindings,
so their removal retains its owner lock without a company sweep. It tries the secret lock without waiting, releases its
transaction locks if that lock is busy, and retries up to three times. Continued
contention returns a retryable conflict. Provider deletion stays outside that
transaction; retrying resumes removal of the already disabled secret. These
guards accompany the hooks that require them.

The runtime snapshot still excludes credentials and arbitrary configuration.
Task-scoped profile bindings, responsible-user consent, gateway sessions,
automatic connector skill overlays, and connection instructions remain in the
existing run preparation path. Invalidation does not create a run identity or
activate a provider session. Transport consumers must preserve those boundaries.

---

<a name="source-doc-plugins-distribution-plugins"></a>

## Plugins supplied by an application distribution

来源 `doc/plugins/DISTRIBUTION-PLUGINS.md`

<a name="source-doc-plugins-distribution-plugins--plugins-supplied-by-an-application-distribution"></a>

### Plugins supplied by an application distribution

A downstream image can add prebuilt plugins without changing Paperclip's
built-in catalog. The operator owns the image and trusts its plugin code.
This is packaging and activation policy, not a sandbox or entitlement system.
Ordinary self-hosted images need no catalog and keep their existing behavior.

Built-in Core plugins also refresh stored display descriptions at startup when
the installed version matches the image. This covers the plugin description,
environment-driver descriptions, and direct config-property help text. All other
manifest fields must match, including permissions, entrypoints, schema rules,
and default values. Pending approval and uninstall states retain their existing
behavior. This refresh updates metadata without restarting a worker. Volume-free
qualification still requires the complete stored manifest to match the image.

<a name="source-doc-plugins-distribution-plugins--image-layout"></a>

#### Image layout

Use `distribution/catalog.json` beneath `PAPERCLIP_BUNDLED_PLUGIN_ROOT`
(default `/app/packages/plugins`). Each plugin has a stable directory below
`distribution/`, containing its `package.json`, compiled manifest, worker and
optional UI. Bundle runtime dependencies; startup never installs them.

```json
{
  "schemaVersion": 1,
  "plugins": [{
    "key": "example-extension",
    "pluginKey": "example.extension",
    "version": "1.0.0",
    "directory": "example-extension",
    "digest": "sha256:<64 lowercase hex characters>"
  }]
}
```

The digest covers a sorted depth-first file inventory. Each entry is
`[relativePosixPath, "sha256:" + sha256(fileBytes), permissionBits & 0777]`.
Hash the UTF-8 JSON serialization of the inventory and prefix it with
`sha256:`. The server's `distributionBundleDigest` implements this contract.
There are no symbolic links or special files. A bundle is limited to 10,000
files, 256 MiB and 32 directory levels. Catalog keys, plugin IDs and directory
names must be unique; a distribution cannot replace a built-in key or ID.

On startup, the host validates the catalog, hashes the bundle before importing
its executable manifest, and validates package version and confined prebuilt
entrypoints. Malformed catalogs and integrity failures stop startup. Deploy
the catalog and bundles atomically as part of the image; keep them read-only
in operation. This detects packaging errors but does not authenticate an
untrusted image builder. Image provenance and signatures remain deployment
responsibilities.

<a name="source-doc-plugins-distribution-plugins--provider-credentials"></a>

##### Provider credentials

An image author can set `workerCredentialEnv` on a distribution catalog
entry to pass provider API keys from the host environment. For example,
`"workerCredentialEnv": ["EXAMPLE_API_KEY"]` lets the worker receive
`EXAMPLE_API_KEY` when the deployment sets it. List 1 to 16 distinct
uppercase environment variable names ending in `_API_KEY`, each at most
128 characters. Store the names in the catalog and set the values through
the deployment.

Core grants these variables to the selected, digest-verified worker when
it declares `environment.drivers.register`. This grant is available through
managed image activation. The ordinary `plugins.workerEnv` credential
restriction applies independently.

Before emitting this field, image builders can check for
`workerCredentialEnv` in the capability list at
`server/src/services/distribution-plugin-catalog-capabilities.json` in the
target Core source revision. Older versions reject the unknown catalog field.

<a name="source-doc-plugins-distribution-plugins--selection-upgrades-and-rollback"></a>

#### Selection, upgrades and rollback

Managed instances select a distribution key through the existing
`plugins.autoInstall` list. Existing install, capability validation, API
compatibility, worker and health mechanisms apply. A worker or install failure
is recorded as a plugin error without taking down the application.

A managed instance can also give a selected plugin process variables through
`plugins.workerEnv`. The document holds variable names, not values. The deployment
sets the values in the server's process environment:

```json
{ "plugins": {
  "autoInstall": ["example-extension"],
  "workerEnv": { "example-extension": ["EXAMPLE_ORIGIN", "EXAMPLE_CAPABILITY"] }
} }
```

Each key must be in `autoInstall`. Startup fails if a name looks like a host
credential, such as one with `KEY`, `TOKEN`, `SECRET`, `PASSWORD`, `DATABASE` or
`JWT` as a word, or if it controls how the worker loads code, such as
`NODE_OPTIONS`. Give a granted variable a name for its own use, not a reused host
variable. Only the plugin with that catalog key receives the variables. A managed
instance runs a selected plugin only from the current image, so an install from
another source does not start.

A grant does not give access to any company. To let a plugin serve a company with
no saved configuration, name the company in `plugins.enabledCompanies`:

```json
{ "plugins": {
  "autoInstall": ["example-extension"],
  "enabledCompanies": { "example-extension": ["<company-uuid>"] }
} }
```

The plugin then receives resource lifecycle events for that company and can use
project instance secrets there. A company can still disable the plugin. This does
not give access for background worker calls. Those still need a saved company
configuration. Core reads the list from the document on each use and does not save
it, so a database restore cannot bring back access that the document removed.

Removing a key from `autoInstall` does not uninstall the plugin. Its record
stays, and startup qualification reports it as `unsupported_plugin_registration`
because the current image no longer selects it. To remove a plugin, name its
catalog key in `plugins.uninstall`:

```json
{ "plugins": {
  "autoInstall": ["example-extension"],
  "uninstall": ["example-provider"]
} }
```

A key in both lists fails startup. A key the catalog does not know is logged and
skipped. Before plugins load, the instance uninstalls each listed plugin the way
an operator uninstall does: the record is marked `uninstalled` and its data is
kept. It then archives every environment the plugin served, unless another
installed plugin serves the same sandbox provider. If the instance default was
one of those environments and the document declares an `instanceDefault`
environment, agents that follow the default are set to that environment and the
default moves to it. Agents that had chosen an archived environment then follow
the default. Each move goes through the agent's normal environment change, so it
may pause the agent while the new environment sets it up, and it is recorded in
the activity log as `agent.environment_moved`. Without an `instanceDefault`
environment, the default and its agents are left as they are. Each step skips
work an earlier boot finished. Putting the key back in `autoInstall` reinstalls
the plugin.

A build accepts `plugins.uninstall` only when
`server/src/services/managed-config-capabilities.json` lists `pluginUninstall`.

The catalog alone does not auto-enable plugins on self-hosted instances.
Operators can explicitly install catalog entries through the normal plugin
CLI. The package's manifest ID and version must match the catalog.
The manifest's worker and optional UI entrypoints must match the verified
`package.json` declarations and stay inside the bundle.

At boot, selected distribution entries adopt the current image's package path
even when a previous npm or local install has the same version. Reconciliation
keeps the registry ID, configuration and stored state. With unchanged permissions,
operator-disabled status is retained. A replacement that adds capabilities is
saved atomically in `upgrade_pending`, even for same-version bundles. It cannot
activate until an operator reviews the manifest and enables it through the normal
plugin lifecycle. Invalid capability declarations are rejected before persistence.
Runtime refreshes also reject unapproved capability additions before starting code.
Rolling back an unapproved replacement refreshes the displayed manifest but
retains `upgrade_pending`. Review the rollback manifest and explicitly enable it
to resume. A smaller capability set alone cannot prove prior approval: it may
retain an unapproved permission, and the plugin may originally have been disabled.
Ordinary upgrades/downgrades of an approved, ready plugin continue automatically.

Keep each key's directory stable across releases. The activation guard also
covers persisted installs: a plugin removed from the image catalog, or no
longer selected in managed configuration, cannot activate on restart. Its
stored image path remains the source marker if the directory disappears; package
resolution cannot substitute an npm copy. Keep the catalog root stable as well.
An explicit operator reinstall changes a package's source; editing database rows
or replacing the catalog root is outside this image-selection contract. Plugin
database records remain for rollback. Plugin data migrations must themselves
support the intended rollback window; removing a bundle does not undo them.

A deployment controller must generate `plugins.autoInstall` from the **target
image's** catalog. A union of catalogs from different releases is insufficient:
an older image rejects a key it does not know. Before reverting to a host
version that predates this catalog contract, disable the distribution plugins
and remove their keys from configuration. Such older hosts do not have the
new activation guard.

<a name="source-doc-plugins-distribution-plugins--persistent-application-ui"></a>

#### Persistent application UI

The `appShellOverlay` slot requires `ui.action.register`. It receives the usual
`PluginWidgetProps` context. By default (`mountScope: "shell"`), it mounts once
in both application shells, survives route navigation, and is disposed when the
account or selected company changes, during onboarding, and on sign-out. Slots
that declare `mountScope: "session"` (for headless runtimes such as analytics or
observability) mount once at the signed-in app root, stay mounted across
onboarding and company switches, and are disposed only on account change or
sign-out. Neither scope is mounted on login pages. Local-trusted mode has no
login requirement: its sessionless board may mount overlays, but transitions to
or from an account still dispose the prior state.

The host positions contributions above the mobile navigation and stacks them
at the bottom right. Each plugin owns its launcher, panel, keyboard handling,
focus restoration, accessible labels and request cancellation. Use a bounded,
responsive panel. This slot is not a launcher placement zone and does not
replace modal/launcher APIs. Errors remain inside the existing plugin mount
error boundary.

UI code is trusted browser code. Host context is display context, never proof
of server authorization. A distribution backend must independently validate
the signed-in session and enforce company, tenant and user access rules for
every read and mutation. Keep provider secrets out of plugin UI and manifests.
The service worker's offline cache accepts only same-origin, hashed build assets
under `/assets/`. It does not store or replay application HTML, extension routes
or API data. This policy remains in effect after worker restarts and does not read
the arbitrary-response caches created by older workers.

---

<a name="source-doc-plugins-local-plugin-development"></a>

## Local Plugin Development

来源 `doc/plugins/LOCAL_PLUGIN_DEVELOPMENT.md`

<a name="source-doc-plugins-local-plugin-development--local-plugin-development"></a>

### Local Plugin Development

This is the short happy-path guide for developing a Paperclip plugin from a folder on your machine. You will scaffold a plugin, run it in watch mode, install it into a running Paperclip instance from an absolute local path, and edit code with the plugin worker reloading after each rebuild.

For the full alpha surface — manifest fields, capabilities, managed agents/projects/routines/skills, UI slots, scoped API routes — see [`PLUGIN_AUTHORING_GUIDE.md`](#source-doc-plugins-plugin-authoring-guide).

If your plugin has background-like recurring work, model it as managed resources:
declare managed routines plus managed agents/projects/skills, then reconcile those
resources in worker actions. This gives operators visible work items, budgets,
pause controls, and consistent audits instead of hidden daemon behavior.

<a name="source-doc-plugins-local-plugin-development--prerequisites"></a>

#### Prerequisites

- Node.js 24.11+ and `pnpm`.
- A local Paperclip checkout you can run from source. Local plugin installs read source from disk, so the running server must be able to see the path you give it.

<a name="source-doc-plugins-local-plugin-development--the-five-steps"></a>

#### The five steps

```bash
# 1. Start Paperclip locally
pnpm paperclipai run

# 2. Scaffold a plugin outside the Paperclip repo
paperclipai plugin init @acme/hello-plugin --output ~/dev/paperclip-plugins

# 3. Install dependencies and start the watch build
cd ~/dev/paperclip-plugins/hello-plugin
pnpm install
pnpm dev

# 4. In another terminal, install the plugin from its absolute path
paperclipai plugin install ~/dev/paperclip-plugins/hello-plugin

# 5. Confirm it loaded
paperclipai plugin list
paperclipai plugin inspect acme.hello-plugin
```

That's the loop. The rest of this page explains what each step does and what to expect when you edit code.

<a name="source-doc-plugins-local-plugin-development--1-start-paperclip"></a>

##### 1. Start Paperclip

```bash
pnpm paperclipai run
```

Paperclip listens on `http://127.0.0.1:3100` by default. The CLI talks to that server, so leave it running.

> **Verifying branch behavior?** If you are testing a plugin against routes or
> data shapes that only exist on a feature branch, the server you install into
> must be the one running that branch's code. A long-lived control-plane host
> may be on older code and silently return `API route not found` for routes the
> branch added, which makes the plugin look broken when the real problem is the
> test target. See [Targeting a branch / issue-workspace runtime](#source-doc-plugins-local-plugin-development--targeting-a-branch--issue-workspace-runtime)
> before you install.

<a name="source-doc-plugins-local-plugin-development--2-scaffold-the-plugin"></a>

##### 2. Scaffold the plugin

```bash
paperclipai plugin init @acme/hello-plugin --output ~/dev/paperclip-plugins
```

This creates `~/dev/paperclip-plugins/hello-plugin/` with `src/manifest.ts`, `src/worker.ts`, `src/ui/index.tsx`, an esbuild watch config, a Vitest config, and a snapshot of `@paperclipai/plugin-sdk` from your local Paperclip checkout. You can run the package and tests without publishing anything to npm.

Useful flags:

- `--template <default|connector|workspace|environment>` — starter shape.
- `--category <connector|workspace|automation|ui|environment>` — manifest category.
- `--display-name`, `--description`, `--author` — manifest metadata.
- `--sdk-path <absolute-path>` — point at a specific `packages/plugins/sdk` checkout if you have more than one.

When `plugin init` finishes, it prints the next four commands literally. You can copy them.

<a name="source-doc-plugins-local-plugin-development--3-install-dependencies-and-run-the-watch-build"></a>

##### 3. Install dependencies and run the watch build

```bash
cd ~/dev/paperclip-plugins/hello-plugin
pnpm install
pnpm dev
```

`pnpm dev` runs `esbuild --watch` against the plugin source and emits `dist/manifest.js`, `dist/worker.js`, and `dist/ui/`. Leave it running. Every time you save, esbuild rebuilds the affected output file.

If your plugin has UI and you want a browser-side dev server with hot module replacement during local UI iteration, run `pnpm dev:ui` in a second terminal. It serves `dist/ui/` on `http://127.0.0.1:4177`. This is optional; Paperclip can load the built UI directly from `dist/ui/` without it.

<a name="source-doc-plugins-local-plugin-development--4-install-from-the-absolute-path"></a>

##### 4. Install from the absolute path

```bash
paperclipai plugin install ~/dev/paperclip-plugins/hello-plugin
```

The CLI auto-detects local paths (anything that looks absolute, starts with `./`, `../`, or `~`, or resolves to an existing folder relative to the current directory) and sends `{ isLocalPath: true }` to `POST /api/plugins/install` with the resolved absolute path. If you want to be explicit, pass `--local`.

Before it installs, the CLI probes `GET /api/health` on the instance it is configured to talk to and prints the **target diagnostics** so you can confirm *which* Paperclip you are installing into. You will see a confirmation like:

```
Target Paperclip: http://127.0.0.1:3100
  health: status=ok  version=0.1.0  mode=local_trusted  exposure=private
Installing plugin from local path: /Users/you/dev/paperclip-plugins/hello-plugin
✓ Installed acme.hello-plugin v0.1.0 (ready)
Local plugin installs run trusted local code from your machine.
Keep `pnpm dev` running in /Users/you/dev/paperclip-plugins/hello-plugin;
Paperclip watches rebuilt dist output and reloads the plugin worker.
```

Read that first line. If the API URL, version, or mode is not the instance you expect, stop and re-point the CLI (see [Targeting a branch / issue-workspace runtime](#source-doc-plugins-local-plugin-development--targeting-a-branch--issue-workspace-runtime)) before trusting the result. Pass `--no-verify-target` to skip the probe, or run `paperclipai plugin target` to see the same diagnostics without installing anything.

Relative paths are resolved against the current working directory, so `paperclipai plugin install .` from inside the plugin folder works too.

<a name="source-doc-plugins-local-plugin-development--5-inspect"></a>

##### 5. Inspect

```bash
paperclipai plugin list
paperclipai plugin inspect acme.hello-plugin
```

`list` shows plugin key, status, version, and short error. `inspect` prints the same record with the full last error if there is one. Both accept `--json` if you want to script against them.

<a name="source-doc-plugins-local-plugin-development--targeting-a-branch--issue-workspace-runtime"></a>

#### Targeting a branch / issue-workspace runtime

The five-step loop above assumes one Paperclip on `http://127.0.0.1:3100`. That breaks down the moment your plugin depends on **server code that only exists on a branch**. Examples:

- a new scoped API route the plugin calls (e.g. a `GET /api/companies/:companyId/...` endpoint the branch adds),
- a new field in an existing response the plugin reads,
- a new managed-resource capability the worker reconciles.

If you install the plugin into a long-lived control-plane host that is still on older code, the route or field is missing there. The plugin falls back or errors, and it *looks* like a plugin bug when the real problem is that you tested against the wrong runtime. To verify "what the published plugin will actually do," install into a Paperclip service that is **serving your branch**.

<a name="source-doc-plugins-local-plugin-development--how-the-cli-chooses-its-target"></a>

##### How the CLI chooses its target

The CLI resolves the API base URL in this order (highest priority first):

1. `--api-base <url>` flag on the command,
2. `PAPERCLIP_API_URL` environment variable,
3. the active CLI context profile's `apiBase`,
4. inferred default `http://<PAPERCLIP_SERVER_HOST|localhost>:<PAPERCLIP_SERVER_PORT|config.server.port|3100>`.

So the API URL is explicit and overridable — the gap was never that you *couldn't* point at a branch server, it was that nothing told you which server you ended up on. `paperclipai plugin target` and the pre-install probe close that gap.

<a name="source-doc-plugins-local-plugin-development--run-the-branch-service-and-install-into-it"></a>

##### Run the branch service and install into it

```bash
# 1. From the branch checkout (e.g. an issue worktree), run that branch's server.
#    Pick a port that does not collide with any control-plane instance.
PAPERCLIP_SERVER_PORT=3120 pnpm dev          # or: pnpm paperclipai run

# 2. Confirm the CLI will talk to that exact branch service before installing.
paperclipai plugin target --api-base http://127.0.0.1:3120
# Target Paperclip: http://127.0.0.1:3120
#   health: status=ok  version=<branch-version>  mode=local_trusted  exposure=private

# 3. Install the local-path plugin into that service (not the default host).
paperclipai plugin install ~/dev/paperclip-plugins/hello-plugin \
  --api-base http://127.0.0.1:3120

# Prefer setting it once for the shell instead of repeating --api-base:
export PAPERCLIP_API_URL=http://127.0.0.1:3120
paperclipai plugin target
paperclipai plugin install ~/dev/paperclip-plugins/hello-plugin
```

`plugin target` and the install-time probe both read `GET /api/health`, which returns the server `version`, `deploymentMode`, and `deploymentExposure`. Compare that `version` against the branch you expect to be running. If the diagnostics show a different URL, an unexpected version, or `health: unreachable`, you are about to test against the wrong instance — fix the target before reading anything into the plugin's behavior.

<a name="source-doc-plugins-local-plugin-development--end-to-end-check-that-the-branch-route-is-actually-served"></a>

##### End-to-end check that the branch route is actually served

When the behavior you care about is a branch-only route, hit it directly against the same target you installed into, so you prove the route exists there rather than inferring it from plugin output:

```bash
# Same base URL you installed into; expect JSON, not "API route not found".
curl -s "http://127.0.0.1:3120/api/companies/<companyId>/<branch-route>" \
  -H "Authorization: Bearer $PAPERCLIP_API_KEY" | head
```

If that returns the route's JSON, the branch runtime is serving the route and the plugin is exercising real published behavior. If it returns `API route not found`, the service on that port is not running your branch code — restart the branch server (step 1) and re-check `plugin target` before continuing.

<a name="source-doc-plugins-local-plugin-development--why-not-just-patch-the-control-plane-host"></a>

##### Why not just patch the control-plane host?

You can, but you usually should not. The control-plane host is shared and may be deliberately pinned to a released version. Spinning up the branch service on its own port and pointing the CLI at it keeps your in-progress plugin work isolated, reproducible, and honest about which code it ran against. When you are done, publish the plugin as an npm package and install that form against the host you will actually ship on.

<a name="source-doc-plugins-local-plugin-development--reload-semantics-honestly"></a>

#### Reload semantics, honestly

Paperclip watches the on-disk plugin package after a local install. The watcher targets the runtime entrypoints declared in the package's `paperclipPlugin` field (`dist/manifest.js`, `dist/worker.js`, `dist/ui/`).

When the lifecycle registers a different local package path for the same plugin,
the watcher switches to that directory. Pending changes and late events from the
previous directory do not restart the worker. If the new directory is unavailable
or the plugin no longer has a local path, the old watcher stops.
Only the latest pending path lookup can register a watcher. Manual registration,
unwatching, and shutdown cancel earlier pending lookups.
A watcher error stops the failed watcher while allowing a pending replacement
path lookup to finish.

What that means in practice:

- **Worker code:** save a `.ts` file → esbuild rewrites `dist/worker.js` → Paperclip debounces ~500ms and restarts the plugin worker. The next worker call uses the new code. There is no in-process hot module replacement for worker code; it is a worker restart.
- **Manifest:** save `src/manifest.ts` → `dist/manifest.js` rewrites → the worker restarts and the host re-reads the manifest.
- **Plugin UI:** save a `.tsx` file → esbuild rewrites `dist/ui/` → Paperclip reloads the UI bundle on its next mount. To get HMR during UI iteration, run `pnpm dev:ui` and point at the dev server with `devUiUrl` in your manifest while developing.
- **Without `pnpm dev`:** the watcher only fires on `dist/*` changes. If you stop the watch build, source edits do not reach Paperclip. Restart `pnpm dev` (or run `pnpm build` once) before expecting changes.
- **`node_modules`, `.git`, `.paperclip-sdk`, and other dotfolders are ignored.** Adding a dependency requires the new code to actually be imported and rebuilt before the worker sees it.

The package's own build scripts still own compilation. Paperclip does not compile arbitrary local-path plugins for you. The exceptions are bundled plugins inside the Paperclip repo under `packages/plugins/`: workspace packages auto-build once with `pnpm --filter <package> build`, and standalone sandbox-provider packages under `packages/plugins/sandbox-providers/` first bootstrap package-local dependencies with `pnpm install --ignore-workspace ...` and then run `pnpm build` in place. Set `PAPERCLIP_DISABLE_PLUGIN_AUTOBUILD=1` in the server environment to disable those fallbacks.

<a name="source-doc-plugins-local-plugin-development--local-path-plugins-vs-npm-packages"></a>

#### Local path plugins vs npm packages

Both go through the same install endpoint, but they mean different things:

- **Local path plugins are trusted local code.** Paperclip executes worker code from disk under the same trust boundary as the rest of the running instance. This is meant for developing or operating a plugin against a checkout you control. There is no signature check, no sandboxing of worker code, and no provenance metadata beyond the path. Do not install local-path plugins you did not write.
- **npm packages are the deployable artifact.** `paperclipai plugin install @acme/plugin-foo` (optionally `--version 1.2.3`) installs from your configured npm registry, version-pins, and produces an install record that other operators can reproduce. Ship plugins this way.

When you are done iterating locally, publish the package and reinstall the npm-package form so the install reflects what you will ship.

<a name="source-doc-plugins-local-plugin-development--common-things-to-do-next"></a>

#### Common things to do next

- **Restart cleanly:** `paperclipai plugin disable <key>` pauses the plugin without removing it. `paperclipai plugin enable <key>` brings it back. `paperclipai plugin uninstall <key>` removes the install record; add `--force` to also purge plugin state and settings.
- **Browse examples:** `paperclipai plugin examples` lists the bundled example plugins that ship with the repo, each with a ready-to-run `paperclipai plugin install <path>` line.
- **Go deeper:** [`PLUGIN_AUTHORING_GUIDE.md`](#source-doc-plugins-plugin-authoring-guide) covers worker capabilities, managed agents/projects/routines/skills, plugin database namespaces, scoped API routes, and the shared UI components in `@paperclipai/plugin-sdk/ui`. [`PLUGIN_SPEC.md`](#source-doc-plugins-plugin-spec) is the longer-form specification, including future ideas that are not yet implemented.
- **Routine-first automation:** If your plugin should produce periodic issue work, prefer managed routines and `ctx.routines.managed` reconciliation over custom process loops or unobserved cron code.

<a name="source-doc-plugins-local-plugin-development--troubleshooting"></a>

#### Troubleshooting

- **`Plugin install returned no plugin record` or `error` status.** Run `paperclipai plugin inspect <key>` for the last error. The most common causes are (1) the plugin has not built yet — run `pnpm dev` or `pnpm build` first, (2) the `paperclipPlugin` entries in `package.json` point at files that do not exist on disk, or (3) the manifest failed validation. Bundled repo plugins may auto-build once during install, but external local-path plugins still require you to build them yourself. The Paperclip server log has the full validation error.
- **Edits do not seem to reload.** Confirm `pnpm dev` is still running and writing to `dist/`. If you renamed entry files, update the `paperclipPlugin.manifest` / `paperclipPlugin.worker` / `paperclipPlugin.ui` fields in `package.json` so the watcher targets them.
- **Worker restarts but UI is stale.** Hard-reload the page. If you want HMR, run `pnpm dev:ui` and set `devUiUrl` in your manifest to `http://127.0.0.1:4177` during development.
- **Path arguments fail on Windows.** Quote paths that contain spaces, and prefer absolute paths over `~`-prefixed paths in non-bash shells.
- **Plugin behaves as if a route or field is missing (e.g. `API route not found`, empty data, or a fallback path triggering unexpectedly).** You are probably installed into a Paperclip instance that does not run your branch code. Run `paperclipai plugin target` and compare the reported API URL and `version` against the branch service you meant to test. See [Targeting a branch / issue-workspace runtime](#source-doc-plugins-local-plugin-development--targeting-a-branch--issue-workspace-runtime) to run the branch server and point the CLI at it explicitly.

---

<a name="source-doc-plugins-plugin-authoring-guide"></a>

## Plugin Authoring Guide

来源 `doc/plugins/PLUGIN_AUTHORING_GUIDE.md`

<a name="source-doc-plugins-plugin-authoring-guide--plugin-authoring-guide"></a>

### Plugin Authoring Guide

This guide describes the current, implemented way to create a Paperclip plugin in this repo.

It is intentionally narrower than [PLUGIN_SPEC.md](#source-doc-plugins-plugin-spec). The spec includes future ideas; this guide only covers the alpha surface that exists now.

> **New to plugins?** Start with the short [Local Plugin Development guide](#source-doc-plugins-local-plugin-development) — it walks the CLI happy path (`plugin init` → `pnpm dev` → `plugin install <path>`) end to end. Come back here for the full manifest surface, worker capabilities, and UI components.

<a name="source-doc-plugins-plugin-authoring-guide--current-reality"></a>

#### Current reality

- Treat plugin workers and plugin UI as trusted code.
- Plugin UI runs as same-origin JavaScript inside the main Paperclip app.
- Worker-side host APIs are capability-gated.
- Plugin UI is not sandboxed by manifest capabilities.
- External object reference providers are trusted-install only in the MVP.
  Capabilities gate provider detection/resolution and host API calls, but they
  are not a sandbox boundary for untrusted marketplace code.
- Plugin database migrations are restricted to a host-derived plugin namespace.
- Plugin-managed surfaces are first-class records (agents, projects, routines, and
  skills) rather than private plugin-only state.
- Plugin-owned JSON API routes must be declared in the manifest and are mounted
  only under `/api/plugins/:pluginId/api/*`.
- The host provides a small shared React component kit through
  `@paperclipai/plugin-sdk/ui`; use it for common Paperclip controls before
  building custom versions.
- `ctx.assets` is not supported in the current runtime.

<a name="source-doc-plugins-plugin-authoring-guide--idle-sleep"></a>

#### Idle sleep

An enabled worker blocks automatic idle sleep unless it implements
`onIdleDrain(signal): Promise<"none" | "present" | "unknown">`. This is a live
runtime handshake, not a manifest or version exemption. Older SDKs remain
blockers. Manual shutdown keeps its existing behavior.

The host checks the exact owned, expiring task-drain hold. It closes new worker
admission and checks outstanding RPCs in both directions and live terminal
routes. The SDK also counts accepted handlers and notifications until they
actually finish. Caller timeouts do not count as completion. An unconfirmed
write, missing worker, crash, invalid reply, or expired hold prevents sleep.

The hook must return `none` only when plugin-owned timers, sockets, detached
operations, and cleanup are settled and cannot start work until `signal`
aborts. Do not cancel useful work to make a worker idle. Return `present` while
work remains and `unknown` when completion cannot be proved. The SDK closes
ordinary RPC admission while the hook runs and until the matching hold releases
or expires. Release aborts the signal; expiry does so without another request.
Hooks that suspend autonomous work must arrange its safe resumption on abort.

The handshake does not exempt database work. Enabled jobs, deliveries,
schedules, external ingress, and other persisted work still block sleep until
they have their own safe wake contract. An installed plugin without a matching
live worker receipt also blocks sleep.

Daytona currently opts in only before its worker has contacted the provider.
After provider access it remains a blocker for that process lifetime, even if
the visible operation finishes. Its timeout and terminal cleanup paths need
stronger completion receipts before that restriction can be relaxed. Restarting
does not bypass the separate persisted lease and recovery checks.

<a name="source-doc-plugins-plugin-authoring-guide--required-agent-lifecycle-work"></a>

#### Required agent lifecycle work

Use `onAgentLifecycle` for resources that must be ready before an agent works or
removed before termination completes. Declare both `agentLifecycle: true` and
`agents.lifecycle.manage` in the manifest. The host calls the plugin after the
lifecycle command commits. The lifecycle module owns admission, progress, and
retries; a plugin does not need a readiness data handler or a polling job.

```ts
import { definePlugin } from "@paperclipai/plugin-sdk";
import { reconcileResources } from "./resources.js";

export default definePlugin({
  async setup() {},
  async onAgentLifecycle(request) {
    // Provider code must persist revision fences and tolerate repeated calls.
    const complete = await reconcileResources(request);
    return {
      operationId: request.operationId,
      version: request.version,
      status: complete ? "complete" : "pending",
    };
  },
});
```

`reconcileResources` above is plugin-owned provider code, not an SDK function.
Use `companyId` and `agentId` from the request to scope resources.
Request `agents.read` separately if the handler needs `ctx.agents.get`.
Lifecycle authority does not grant agent configuration writes or secret access.

| Phase | Resource action |
| --- | --- |
| `preparing` | Create or reconcile the agent's resources and wait for readiness. |
| `verifying` | Complete any remaining checks after the host tests the saved harness. |
| `pausing` | Stop resources after the host confirms execution has stopped. |
| `resuming` | Start resources and wait for readiness. |
| `terminating` | Stop resources after the host revokes keys and confirms execution has stopped. |
| `cleaning_up` | Remove owned resources and wait until removal completes. |

Return `pending` while an external operation continues. Return `complete` only
when its effect is confirmed; accepting a deletion request is not completion.
Throw on failure. The host records a fixed error without provider error text.
The agent page shows the phase and offers Retry for failed work.

Calls can repeat, including after a timeout or restart. Retain the highest
version per company and agent, reject older requests, and serialize external
effects or clean up late results. The host's revision fence protects its state;
it cannot cancel a provider request that has already left the process.

The host saves required plugin IDs at first selection. Company-disabled plugins
are excluded then. Disabling or removing a selected plugin blocks progress;
restore it to complete the step. Later installations do not backfill existing
agents. The durable event inbox below is separate: acknowledging an event does
not complete required lifecycle work. See [Agent lifecycle](../AGENT-LIFECYCLE.md)
for phase ordering, recovery, and existing-installation limits.

<a name="source-doc-plugins-plugin-authoring-guide--durable-resource-lifecycle-delivery"></a>

#### Durable resource lifecycle delivery

Declare `resourceLifecycle: ["project"]` (or `["agent", "project"]`) in the
manifest, with `events.subscribe`, and implement `onResourceLifecycle(event)`:

```ts
async onResourceLifecycle(event) {
  const config = await ctx.config.get(event.companyId);
  if (!config.provider) return { eventId: event.id, status: "deferred" };
  const finished = await reconcileCurrentResource(event);
  return { eventId: event.id, status: finished ? "acknowledged" : "retry" };
}
```

Core delivers events to ready plugins with a configuration row for that company,
unless the plugin is disabled there. A workspace storage provider receives project
events only for projects attached to it, plus events for deleted projects. Each
invocation has the event's company scope. The dispatcher wakes after the mutation's outer transaction settles,
on host startup, plugin activation/worker start, and company configuration or
enablement changes. Successful worker `onConfigChanged` completion wakes delivery
again, so a callback that deferred while configuration was still applying is
revisited. Failed scans retain pending work through idle drain. Empty and deferred
queues have no periodic scans. `retry`,
exceptions, invalid results, and unavailable workers leave the event pending and
schedule another attempt after 30 seconds. Other acknowledgments or mutations
do not bypass that event's delay; a host restart may replay it immediately.
`deferred` retains the event without
a retry deadline, useful while waiting for operator configuration. A later wake
revisits deferred events. Acknowledgment immediately exposes subsequent work.

Events contain `id`, `companyId`, `resourceType`, `resourceId`, `action`, and
`createdAt`. Agent actions are `create`, `pause`, `resume`, and `terminate`;
project actions are `create`, `update`, `archive`, and `delete`. Pending hires
produce creation after approval. Project updates include repository/workspace
mutations and restoring an archived project. Deletion is recorded in the same
transaction as removal and survives the project row. Earlier deletions cannot
be reconstructed. Provider cleanup and retention policy belong to the plugin.

Creation is delivered before other events for that resource, even when its
backfilled ID is newer. Remaining events follow ID order. Failed or deferred
resources do not block independent resources. Acknowledgments are stored per
plugin, survive worker/host restarts, and are not a global sequence cursor.
The initial journal migration seeds existing hired agents and projects,
including archived projects; this is a desired-state baseline, not history.
Agent lifecycle participation (`onAgentLifecycle`) remains a separate contract:
acknowledging a resource event does not advance an agent lifecycle phase.

Delivery is at least once. Re-read current authorized state and make provider
operations idempotent; a worker can finish an external effect and exit before
Core commits its acknowledgment. Content-free events contain no repository
credentials or configuration snapshots. Deleted projects may return `null`.
Use stable resource identifiers and fence delayed provider requests when removing
resources. Neither the callback nor an acknowledgment proves mounts are unused.

Delivery uses the same process-local transaction signals as Core's other durable
queues. Startup replays committed work. Independent database writers and separate
active server processes need an explicit ownership/wake protocol; see
[database work signals](../DATABASE.md#transaction-aware-delivery-work-signals).

The existing `ctx.events.listLifecycle(companyId, limit?, afterId?)` and
`acknowledgeLifecycle(companyId, eventId)` remain available for manual consumers.
Do not mix automatic and manual acknowledgment for the same resources. Reads
return one pending event per resource (default 50, maximum 100). `afterId` is a
page cursor, never a durable high-water mark: restart pagination to revisit
failures and transactions that commit later with lower IDs. Offline SDK tests
can seed `lifecycleEvents` with `createTestHarness().seed()`.

<a name="source-doc-plugins-plugin-authoring-guide--external-object-reference-providers"></a>

#### External object reference providers

Plugins can contribute provider-neutral object reference detection and status
resolution for URLs and future explicit links. Declare `objectReferences` in the
manifest and add at least `external.objects.detect` and `external.objects.read`.

```ts
objectReferences: [
  {
    providerKey: "mocktracker",
    displayName: "Mock Tracker",
    objectTypes: ["ticket"],
    urlPatterns: ["https://mock.example/tickets/:id"],
  },
],
```

Implement `onDetectExternalObjects()` in the worker to recognize sanitized URL
candidates and return provider-stable identities. Implement
`onResolveExternalObject()` to return normalized board-safe status metadata.
Paperclip owns inline markdown rendering; plugins must not return React, HTML,
or `dangerouslySetInnerHTML` content for inline references.

<a name="source-doc-plugins-plugin-authoring-guide--scaffold-a-plugin"></a>

#### Scaffold a plugin

Use the CLI scaffold command:

```bash
paperclipai plugin init @yourscope/plugin-name --output /absolute/path/to/plugin-repos
```

That creates `<output>/plugin-name/` with:

- `src/manifest.ts`
- `src/worker.ts`
- `src/ui/index.tsx`
- `tests/plugin.spec.ts`
- `esbuild.config.mjs`
- `rollup.config.mjs`

Inside this monorepo, the scaffold uses `workspace:*` for `@paperclipai/plugin-sdk`.

Outside this monorepo, the scaffold snapshots `@paperclipai/plugin-sdk` from the local Paperclip checkout into a `.paperclip-sdk/` tarball so you can build and test a plugin without publishing anything to npm first. Pass `--sdk-path /absolute/path/to/paperclip/packages/plugins/sdk` if you have more than one Paperclip checkout.

<a name="source-doc-plugins-plugin-authoring-guide--local-development-workflow"></a>

#### Local development workflow

See the short [Local Plugin Development guide](#source-doc-plugins-local-plugin-development) for the full happy path (`pnpm dev` → `paperclipai plugin install <absolute-path>` → `paperclipai plugin list`) and reload semantics.

Minimum verification from the generated plugin folder:

```bash
pnpm install
pnpm typecheck
pnpm test
pnpm build
```

<a name="source-doc-plugins-plugin-authoring-guide--supported-alpha-surface"></a>

#### Supported alpha surface

<a name="source-doc-plugins-plugin-authoring-guide--createos-sandbox-provider"></a>

##### CreateOS sandbox provider

The in-repo [`@paperclipai/plugin-createos`](../../packages/plugins/sandbox-providers/createos/README.md)
package implements environment lifecycle hooks and incremental managed-process
output and binary workspace transfers using CreateOS's public HTTP API. It does
not advertise interactive login or template capture. Install
the built package by local path; its optional managed-image catalog key is
`createos`. The package README describes configuration and the opt-in live smoke.

<a name="source-doc-plugins-plugin-authoring-guide--boxd-sandbox-provider"></a>

##### boxd sandbox provider

The in-repo [`@paperclipai/plugin-boxd`](../../packages/plugins/sandbox-providers/boxd/README.md)
package implements the environment lifecycle hooks on isolated boxd microVMs
through the `@boxd-sh/sdk` package. It supports reusable leases: a released
machine is suspended and the next run resumes it with its disk, memory and
processes. It also implements the stop and inspect hooks, and it bounds a lease
with a provider-side delete timer when the host requests an expiry. It does not
advertise interactive login, template capture or native file sync. Install the
built package by local path; its optional managed-image catalog key is `boxd`.
The package README describes configuration and the opt-in live smoke.

<a name="source-doc-plugins-plugin-authoring-guide--worker-apis"></a>

##### Worker APIs

Worker:

- config
- events
- jobs
- launchers
- http
- secrets
- activity
- state
- database namespace via `ctx.db`
- scoped JSON API routes declared with `apiRoutes`
- entities
- projects, project workspaces, and plugin-managed projects
- companies
- issues, comments, namespaced `plugin:<pluginKey>` origins, blocker relations, checkout assertions, assignment wakeups, and orchestration summaries
- agents, plugin-managed agents, and agent sessions
- plugin-managed routines
- plugin-managed skills
- goals
- data/actions
- streams
- tools
- metrics
- logger

<a name="source-doc-plugins-plugin-authoring-guide--plugin-database-declarations"></a>

##### Plugin database declarations

First-party or otherwise trusted orchestration plugins can declare:

```ts
database: {
  migrationsDir: "migrations",
  coreReadTables: ["issues"],
}
```

Required capabilities are `database.namespace.migrate` and
`database.namespace.read`; add `database.namespace.write` for runtime mutations.
The host derives `ctx.db.namespace`, runs SQL files in filename order before the
worker starts, records checksums in `plugin_migrations`, and rejects changed
already-applied migrations.

Migration SQL may create or alter objects only inside `ctx.db.namespace`. It may
reference whitelisted `public` core tables for foreign keys or read-only views,
but may not mutate/alter/drop/truncate public tables, create extensions,
triggers, untrusted languages, or runtime multi-statement SQL. Runtime
`ctx.db.query()` is restricted to `SELECT`; runtime `ctx.db.execute()` is
restricted to namespace-local `INSERT`, `UPDATE`, and `DELETE`.

<a name="source-doc-plugins-plugin-authoring-guide--scoped-plugin-api-routes"></a>

##### Scoped plugin API routes

Plugins can expose JSON-only routes under their own namespace:

```ts
apiRoutes: [
  {
    routeKey: "initialize",
    method: "POST",
    path: "/issues/:issueId/smoke",
    auth: "board-or-agent",
    capability: "api.routes.register",
    checkoutPolicy: "required-for-agent-in-progress",
    companyResolution: { from: "issue", param: "issueId" },
  },
]
```

The host resolves the plugin, checks that it is ready, enforces
`api.routes.register`, matches the declared method/path, resolves company access,
and applies checkout policy before dispatching to the worker's `onApiRequest`
handler. The worker receives sanitized headers, route params, query, parsed JSON
body, actor context, and company id. Do not use plugin routes to claim core
paths; they always remain under `/api/plugins/:pluginId/api/*`.

<a name="source-doc-plugins-plugin-authoring-guide--managed-paperclip-resources"></a>

#### Managed Paperclip resources

Plugins that provide durable Paperclip business objects should declare them in
the manifest and let the host create or relink the actual records per company.
Do this for plugin-owned agents, projects, routines, and skills.
Do not hide long-lived work behind private plugin state when it should be visible
to the board, scoped to a company, audited, budgeted, and assigned like normal
Paperclip work.

Content-oriented plugins, such as LLM Wiki-style ingestion or durable knowledge
systems, should use the same pattern: managed projects for operation issues,
managed agents plus managed skills for LLM work, and managed routines for
ingest, lint, refresh, or maintenance runs.

Use these surfaces:

- Managed agents: declare top-level `agents[]` and require
  `agents.managed`. Use this when the plugin provides a named worker the board
  should see in the org, budget, pause, invoke, and inspect. Managed agents are
  normal Paperclip agents with plugin ownership metadata, not background plugin
  workers.
- Managed projects: declare top-level `projects[]` and require
  `projects.managed`. Use this when the plugin needs a stable company-scoped
  project for its issues, routines, or workspace-oriented UI. Keep plugin work
  in a project instead of scattering generated issues across unrelated projects.
- Managed routines: declare top-level `routines[]` and require
  `routines.managed`. Use this for scheduled, webhook, or manually triggered
  jobs that should create visible Paperclip issues. Prefer managed routines over
  plugin `jobs[]` for recurring business work; plugin jobs are for plugin
  runtime maintenance that does not need a board-visible task trail.
- Managed skills: declare top-level `skills[]` and require `skills.managed`.
  Use this for reusable plugin capabilities that should be surfaced to operators and
  synced into Paperclip managed agents.

Managed resources are resolved by stable plugin keys, not hardcoded database
ids. In a worker action or data handler, call `ctx.agents.managed.reconcile()`,
`ctx.projects.managed.reconcile()`, `ctx.routines.managed.reconcile()`, and
`ctx.skills.managed.reconcile()` for
the current `companyId`. `reconcile()` creates the missing resource, relinks a
recoverable binding, or returns the existing resource. `reset()` reapplies the
manifest defaults when the operator wants to restore the plugin's suggested
configuration.

Declare dependencies between managed resources with refs. A routine can point
at a managed agent through `assigneeRef` and at a managed project through
`projectRef`. Reconcile the referenced agent and project before reconciling the
routine; if a ref is still missing, the routine resolution reports
`missing_refs` instead of guessing.

```ts
import type { PaperclipPluginManifestV1 } from "@paperclipai/plugin-sdk";

const manifest: PaperclipPluginManifestV1 = {
  id: "example.research-plugin",
  apiVersion: 1,
  version: "0.1.0",
  displayName: "Research Plugin",
  description: "Creates a managed research agent and scheduled research routine.",
  author: "Example",
  categories: ["automation"],
  capabilities: [
    "agents.managed",
    "projects.managed",
    "routines.managed",
    "skills.managed",
    "instance.settings.register",
  ],
  entrypoints: {
    worker: "./dist/worker.js",
    ui: "./dist/ui",
  },
  agents: [
    {
      agentKey: "researcher",
      displayName: "Researcher",
      role: "research",
      title: "Research Agent",
      capabilities: "Runs recurring research briefs for this company.",
      adapterPreference: ["codex_local", "claude_local", "process"],
      instructions: {
        content: "Follow the Paperclip heartbeat and produce concise research briefs.",
      },
    },
  ],
  projects: [
    {
      projectKey: "research",
      displayName: "Research",
      description: "Recurring research work created by the Research Plugin.",
      status: "in_progress",
    },
  ],
  routines: [
    {
      routineKey: "weekly-brief",
      title: "Weekly research brief",
      description: "Create a short research brief for the board.",
      assigneeRef: { resourceKind: "agent", resourceKey: "researcher" },
      projectRef: { resourceKind: "project", resourceKey: "research" },
      priority: "medium",
      triggers: [
        {
          kind: "schedule",
          label: "Monday morning",
          cronExpression: "0 9 * * 1",
          timezone: "America/Chicago",
          enabled: false,
        },
      ],
    },
  ],
  skills: [
    {
      skillKey: "weekly-brief-skills",
      displayName: "Weekly Briefer",
      description: "Reusable skill for the managed research workflow.",
    },
  ],
  ui: {
    slots: [
      {
        type: "settingsPage",
        id: "settings",
        displayName: "Research",
        exportName: "SettingsPage",
      },
    ],
  },
};

export default manifest;
```

In the worker, expose a small setup action or settings-page action that
reconciles the resources for the selected company:

```ts
import { definePlugin } from "@paperclipai/plugin-sdk";

export default definePlugin({
  setup(ctx) {
    ctx.actions.register("setup-company", async (params) => {
      const companyId = String(params.companyId ?? "");
      if (!companyId) throw new Error("companyId is required");

      const project = await ctx.projects.managed.reconcile("research", companyId);
      const agent = await ctx.agents.managed.reconcile("researcher", companyId);
      const routine = await ctx.routines.managed.reconcile("weekly-brief", companyId);
      const skill = await ctx.skills.managed.reconcile("weekly-brief-skills", companyId);

      return { project, agent, routine, skill };
    });
  },
});
```

Authoring rules:

- Keep keys stable once published. Renaming `agentKey`, `projectKey`,
  `routineKey`, or `skillKey` creates a new managed resource from the host's
  point of view.
- Use managed agents for plugin-provided labor. Use `ctx.agents.invoke()` or
  `ctx.agents.sessions` only after you have a real agent id, either selected by
  the operator or resolved from `ctx.agents.managed`.
- Use managed routines for recurring or externally triggered work that should
  produce tasks. Schedule, webhook, and API triggers are visible routine
  triggers, and each run has the normal Paperclip issue/audit trail.
- Use managed skills for reusable operator-visible capabilities that are shared
  by managed agents. Reconcile skill declarations by `skillKey` and keep the
  declared skill markdown and files in sync with agent behavior.
- Use managed projects to keep plugin-generated work organized and to give
  project-scoped plugin UI a stable home. For filesystem access inside a
  project, still resolve project workspaces through `ctx.projects`.
- Keep defaults conservative. Managed declarations are suggestions owned by the
  plugin, but the resulting resources are normal Paperclip records that the
  operator can inspect, pause, and adjust.

UI:

- `usePluginData`
- `usePluginAction`
- `usePluginStream`
- `usePluginToast`
- `useHostContext`
- typed slot props from `@paperclipai/plugin-sdk/ui`

Mount surfaces currently wired in the host include:

- `page`
- `settingsPage`
- `dashboardWidget`
- `sidebar`
- `routeSidebar`
- `sidebarPanel`
- `detailTab`
- `taskDetailView`
- `projectSidebarItem`
- `globalToolbarButton`
- `appShellOverlay` (persistent, signed-in application shell)
- `organizationSwitcher` (one React contribution replacing the organization menu)
- `toolbarButton`
- `contextMenuItem`
- `commentAnnotation`
- `commentContextMenuItem`

<a name="source-doc-plugins-plugin-authoring-guide--routesidebar-and-the-app-sidebar"></a>

##### `routeSidebar` and the app sidebar

A `routeSidebar` slot gives a plugin page route its own contextual navigation.
It **coexists** with the main app sidebar rather than replacing it: while your
route is active the host collapses the app `<Sidebar/>` to its 64px icon rail
(still hover/peek-able) and renders your sidebar in a second pane, yielding
`[ app rail ][ your sidebar ][ content ]`.

Because the host drives this collapse, a plugin should **not** mount
`RequestCollapsedSidebar` or otherwise try to collapse the app sidebar itself —
doing so is redundant and fights the host. While your route is active the app
rail is forced collapsed (its expand toggle is hidden), overriding any user pin
— a secondary sidebar always collapses the primary. This force never changes the
user's saved expanded/collapsed preference, so the host restores exactly what
the user chose as soon as they navigate away.

<a name="source-doc-plugins-plugin-authoring-guide--shared-host-components"></a>

#### Shared host components

Use shared components from `@paperclipai/plugin-sdk/ui` when the plugin needs a
Paperclip-native control. The host owns the implementation, so plugins inherit
the board's current styling, ordering, recent selections, and dark-mode behavior
without importing `ui/src` internals.

Prefer shared components for common Paperclip UX patterns to reduce drift and
deprecation risk, especially for task/assignment flows and routine or sidebar-like
plugin screens.

Currently exposed components include:

- `MarkdownBlock` and `MarkdownEditor` for rendered and editable markdown.
- `FileTree` for serializable file and directory trees.
- `IssuesList` for a native company-scoped issue table.
- `AssigneePicker` for the same agent/user selector used in the new issue pane.
  Use the controlled `value` format `agent:<id>`, `user:<id>`, or `""`.
- `ProjectPicker` for the same project selector used in the new issue pane.
  Use the controlled project id value, or `""` for no project.
- `ManagedRoutinesList` for plugin-owned routine settings pages.

```tsx
import { AssigneePicker, ProjectPicker } from "@paperclipai/plugin-sdk/ui";

export function PluginAssignmentControls({ companyId }: { companyId: string }) {
  const [assignee, setAssignee] = useState("");
  const [projectId, setProjectId] = useState("");

  return (
    <>
      <AssigneePicker
        companyId={companyId}
        value={assignee}
        onChange={(value) => setAssignee(value)}
      />
      <ProjectPicker
        companyId={companyId}
        value={projectId}
        onChange={setProjectId}
      />
    </>
  );
}
```

<a name="source-doc-plugins-plugin-authoring-guide--file-and-path-ui"></a>

#### File and path UI

Plugin UI often needs to render a file tree, accept a folder path, or browse a
project workspace. There are three different surfaces for that, and they map to
different trust and data-flow boundaries. Pick the surface that matches the
data the plugin actually has.

<a name="source-doc-plugins-plugin-authoring-guide--when-to-use-the-shared-filetree"></a>

##### When to use the shared `FileTree`

Use `FileTree` from `@paperclipai/plugin-sdk/ui` whenever the plugin only needs
to render a serializable file/directory list and react to selection or
expand/collapse. The host owns the implementation, so plugin UI inherits the
board's icons, indent, focus ring, and dark-mode styling without importing host
internals.

```tsx
import {
  FileTree,
  type FileTreeNode,
} from "@paperclipai/plugin-sdk/ui";

const nodes: FileTreeNode[] = [
  { name: "AGENTS.md", path: "AGENTS.md", kind: "file", children: [] },
  {
    name: "wiki",
    path: "wiki",
    kind: "dir",
    children: [
      { name: "index.md", path: "wiki/index.md", kind: "file", children: [] },
    ],
  },
];

export function WikiTree() {
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set(["wiki"]));
  const [selected, setSelected] = useState<string | null>(null);

  return (
    <FileTree
      nodes={nodes}
      selectedFile={selected}
      expandedPaths={expanded}
      onSelectFile={(path) => setSelected(path)}
      onToggleDir={(path) =>
        setExpanded((current) => {
          const next = new Set(current);
          next.has(path) ? next.delete(path) : next.add(path);
          return next;
        })
      }
    />
  );
}
```

Good fits:

- LLM Wiki page navigation in `packages/plugins/plugin-llm-wiki` builds a
  `FileTreeNode[]` from worker query results and renders it through `FileTree`.
- The example `plugin-file-browser-example` lazily fetches a directory's
  children through a `loadFileList` action when `onToggleDir` fires, then
  merges the children into the local tree state — letting the shared component
  handle rendering and selection.

Boundary rules:

- Keep the prop surface serializable (`nodes`, `expandedPaths`, `checkedPaths`,
  `fileBadges`, `fileTones`). Do not pass arbitrary render functions across the
  plugin/host boundary in v1; the supported escape hatches are
  `fileBadges` (status pill keyed by path) and `fileTones` (row tone keyed by
  path).
- Do not import the host's `FileTree.tsx` or any `ui/src/*` module. The SDK
  declaration is the only supported import path for plugin UI.
- The shared `FileTree` is for rendering and selection. Plugin-specific editors,
  ingest flows, query forms, and lint runs stay inside the plugin and do not
  belong as `FileTree` props.

<a name="source-doc-plugins-plugin-authoring-guide--when-to-declare-localfolders"></a>

##### When to declare `localFolders`

When the plugin needs operator-configured filesystem roots — typically for
trusted local plugins like wiki tooling — declare `localFolders[]` on the
manifest and add the `local.folders` capability. The host renders a settings
surface for the operator to set the absolute path, validates the path
server-side (containment, symlinks, required files/directories), and exposes
`ctx.localFolders.readText()` and `ctx.localFolders.writeTextAtomic()` in the
worker.

```ts
export const manifest = {
  capabilities: ["local.folders"],
  localFolders: [
    {
      folderKey: "content-root",
      displayName: "Content root",
      access: "readWrite",
      requiredDirectories: ["sources", "pages"],
      requiredFiles: ["schema.md"],
    },
  ],
};
```

Use this when:

- The data lives outside any project workspace.
- Reads and writes need company-scoped configuration.
- The operator picks the path once in plugin settings and the worker resolves
  files relative to that root.

Do not use `localFolders` to grant the UI direct browser-side access to the
filesystem — there is no such capability. The browser still goes through the
worker via `getData` / `performAction`, and the worker only exposes paths it
chose to expose.

<a name="source-doc-plugins-plugin-authoring-guide--reading-project-snapshots"></a>

##### Reading project snapshots

Workers with `projects.read`, `project.workspaces.read`, and
`projects.instance-secrets` can call
`ctx.projects.readSnapshots(projectIds, companyId, entityType)` to read up to
64 distinct projects in one call. Each snapshot includes workspaces, the
worker's authorized instance secrets, and its own company-scoped entity of the
given type keyed by the project ID. A missing, archived, inaccessible, or
changing project fails the whole request. Older hosts return `null` through
the SDK. Keep instance secrets inside the trusted worker.

<a name="source-doc-plugins-plugin-authoring-guide--when-to-keep-worker-mediated-project-workspace-browsing"></a>

##### When to keep worker-mediated project workspace browsing

When the data lives inside an existing project workspace, keep the browsing
flow worker-mediated:

- The worker uses `ctx.projects.listWorkspaces()` to resolve the workspace
  path, then reads its filesystem with normal Node APIs.
- The plugin UI calls a `getData` handler for the root listing and an action
  for lazy children, then renders them through `FileTree`.
- The worker is the only side that touches the disk. The browser receives a
  serializable tree and never sees raw absolute paths it can replay.

The example `plugin-file-browser-example` is the reference for this pattern:
the worker registers `fileList` (data) and `loadFileList` (action) over the
same handler, and the UI uses the action for on-toggle directory loading so the
shared `FileTree` stays the rendering surface.

<a name="source-doc-plugins-plugin-authoring-guide--mixing-surfaces"></a>

##### Mixing surfaces

A single plugin can use more than one of these. The LLM Wiki uses
`localFolders` for its content root, then renders the resulting page list
through `FileTree`. The file browser example uses `ctx.projects.listWorkspaces`
to pick a workspace and renders its on-disk tree through `FileTree` with lazy
loading. Pick the boundary per data source, not per plugin.

<a name="source-doc-plugins-plugin-authoring-guide--company-routes"></a>

#### Company routes

Plugins may declare a `page` slot with `routePath` to own a company route like:

```text
/:companyPrefix/<routePath>
```

Rules:

- `routePath` must be a single lowercase slug
- it cannot collide with reserved host routes
- it cannot duplicate another installed plugin page route

<a name="source-doc-plugins-plugin-authoring-guide--publishing-guidance"></a>

#### Publishing guidance

- Use npm packages as the deployment artifact.
- Treat repo-local example installs as a development workflow only.
- Prefer keeping plugin UI self-contained inside the package.
- Do not rely on host design-system components or undocumented app internals.
- GitHub repository installs are not a first-class workflow today. For local development, use a checked-out local path. For production, publish to npm or a private npm-compatible registry.

<a name="source-doc-plugins-plugin-authoring-guide--verification-before-handoff"></a>

#### Verification before handoff

At minimum:

```bash
pnpm --filter <your-plugin-package> typecheck
pnpm --filter <your-plugin-package> test
pnpm --filter <your-plugin-package> build
```

If you changed host integration too, also run:

```bash
pnpm -r typecheck
pnpm test:run
pnpm build
```

For image-supplied plugins and the persistent shell lifecycle, see
[Distribution plugins](#source-doc-plugins-distribution-plugins).

<a name="source-doc-plugins-plugin-authoring-guide--organization-switcher"></a>

##### Organization switcher

Declare one `organizationSwitcher` slot with `ui.sidebar.register`. The host
passes `PluginOrganizationSwitcherProps`: current company display data, collapsed
and open state, navigation/logout callbacks, and an icon renderer. Use the host
logout callback; authenticate remote account requests at their owning service.
`currentCompany` describes the host-local company. A distribution plugin must
resolve its external account/organization label itself; the host does not fetch
that portfolio on the plugin's behalf.
The slot props and `useHostContext()` are display context, not proof of identity.
The host reserves the trigger with a neutral placeholder while account, company,
and plugin discovery load. Plugins should reserve the same space while their
external label loads and retain resolved labels during same-account refreshes.
The host resets plugin state on account/company changes and keeps its built-in
menu when no unique contribution exists, discovery fails, the module is missing,
or rendering throws. The slot is a React-only contract; do not use a custom
element export. This replaces only the menu, not company policy or authorization.

<a name="source-doc-plugins-plugin-authoring-guide--runner-task-worker-hooks"></a>

#### Runner task worker hooks

A plugin can declare `supportsTasks` on an environment driver and implement
`onEnvironmentTask`. See the [task API](#source-doc-plugins-plugin-environment-tasks) for the
operations, validation, and lease rules. This hook does not add a shell or file
transfer API. Native agent execution is a separate integration.

<a name="source-doc-plugins-plugin-authoring-guide--plugin-provided-runner-execution"></a>

#### Plugin-provided Runner execution

Plugins can [provide Runner execution through environment drivers](#source-doc-plugins-plugin-runner-execution).
Core can select this path for `paperclip_runner` agents assigned to a saved plugin
environment. The plugin owns project volumes and starts Runner from structured
task launch inputs. Core connects PRP and verifies cancellation and durable cleanup.
Resource transfer and credential synchronization use a separate workflow.
Persistent computers keep their agent home and session files between runs. No remote shell, file-command,
or workspace hook is required. The guide defines the task operations, lease
hooks, artifact qualification, and supported per-turn lifecycle.

---

<a name="source-doc-plugins-plugin-environment-tasks"></a>

## Environment task API

来源 `doc/plugins/PLUGIN_ENVIRONMENT_TASKS.md`

<a name="source-doc-plugins-plugin-environment-tasks--environment-task-api"></a>

### Environment task API

An environment driver can provide a Runner task through a worker hook.
The task API has no shell command. Its optional file-read and file-write
operations are scoped to the active task workspace.

This API is a server and worker contract. The [native execution integration](#source-doc-plugins-plugin-runner-execution)
connects a task-capable environment to a Runner run.

<a name="source-doc-plugins-plugin-environment-tasks--declare-the-hook"></a>

#### Declare the hook

Set `supportsTasks: true` on the environment driver in the plugin manifest.
Implement `onEnvironmentTask` with the SDK types:

```ts
import type {
  PluginEnvironmentTaskParams,
  PluginEnvironmentTaskResult,
} from "@paperclipai/plugin-sdk";

type TaskHook = (
  params: PluginEnvironmentTaskParams,
) => Promise<PluginEnvironmentTaskResult>;
```

Core requires the `environment.drivers.register` capability, a ready plugin,
the manifest declaration, and the worker's `environmentTask` method.
The SDK validates each operation and its result before it returns the result.
See [the schemas](../../packages/plugins/sdk/src/environment-tasks.ts) for all fields.

<a name="source-doc-plugins-plugin-environment-tasks--operations"></a>

#### Operations

| Operation | Result | Required behavior |
| --- | --- | --- |
| `describe` | `description` | Return the installed Runner version and SHA-256 digest. |
| `prepare` | `prepared` | Prepare the provider configuration for the exact Core requirements. Do not start a process. |
| `submit` | `accepted` | Start the same opaque task at most once. Use the structured launch inputs. |
| `copilot_metadata` | `copilot_metadata` | Verify a Copilot account and model on a private setup lease. Send no prompt. |
| `connection` | `connection` | Return an authenticated WSS endpoint and its generation. |
| `status` | `status` | Report the phase and observed process termination. |
| `check_project_auth` | `project_auth` | Validate the prepared project configuration before managed credential transfer. |
| `read_file` | `file` | Read one bounded, task-scoped file from the active task. |
| `write_file` | `file_write` | Create one bounded, verified file in the active task's workspace. Never replaces a file. |
| `read_state` | `state` | Read the exact retained Runner checkpoint. |
| `archive_state` | `state` | Archive suspended authority with an idempotent archive key. Keep provider session files. |
| `credentials` | `credentials` | Return the selected account after process termination. |
| `stop` | `accepted` | Stop the task and its descendants. Fence a delayed submission. |
| `complete` | `accepted` | Release task resources after Core saves required results. |
| `release` | `released` | End active use of an exact, settled Runner session. Requires `releaseResumeVersion: 1`. |
| `resume` | `resume` | Request the same logical session with a fresh bootstrap ticket. Requires `releaseResumeVersion: 1`. |

For a refused `submit` with `resumeFrom`, a driver can throw an error with
`status: 409`, `code: "SESSION_STATE_UNAVAILABLE"`, and `reason` set to
`"unresolved_operation"` or `"source_state_unverified"`. The SDK worker and
Core preserve only these closed diagnostic fields. They replace the provider
message and omit provider identities and text. Read the validated RPC envelope
with `readEnvironmentTaskErrorDiagnostic`.

This diagnostic does not authorize a retry, replacement, cleanup or state
change. Other task failures keep the existing generic error. An older SDK
does not carry this diagnostic. Operation and call identities, when needed,
must come from Core's own retained records.

Each result must contain the task ID from the request. Core rejects a result
with a different ID or result kind. A WSS URL must have no user information,
query, or fragment. Return authentication in the secret headers.

`submit` contains the PRP version range, Runner identity, bootstrap ticket,
authorized project IDs, and optional launch limits. It can also contain a saved
task ID for session reuse and a typed credential. Core does not supply an
executable command or a guest path.

<a name="source-doc-plugins-plugin-environment-tasks--typed-credentials"></a>

##### Typed credentials

The `credential` field has one of these types:

| `type` | Contents | Harness |
| --- | --- | --- |
| `auth-file` | `provider` and `content`: the provider's saved sign-in file, as written | `codex`, `grok`, or `antigravity` |
| `claude-env` | `environment`: exactly one of `CLAUDE_CODE_OAUTH_TOKEN` or `ANTHROPIC_API_KEY` | `claude` |
| `provider-env` | `provider` and `environment`: one complete variable set for that provider | `grok`, `copilot`, `opencode` or `antigravity` |

An `auth-file` carries a saved Codex, Grok, or Google sign-in. Install it as
written in the provider's home. When the provider refreshes it, the `credentials`
operation returns the refreshed copy in the same form, and Core saves it to the
account. `ENVIRONMENT_TASK_AUTH_FILE_PROVIDERS` exports the provider list.

A `provider-env` credential contains exactly one of these variable sets and no
other variable:

| `provider` | Variable sets |
| --- | --- |
| `grok` | `XAI_API_KEY` |
| `copilot` | `COPILOT_GITHUB_TOKEN` |
| `opencode` | `OPENROUTER_API_KEY`, or `PAPERCLIP_AI_PROVIDER_URL` with `PAPERCLIP_AI_PROVIDER_KEY` |
| `antigravity` | `GEMINI_API_KEY`, or `PAPERCLIP_ACPX_ANTIGRAVITY_AUTH_JSON_SECRET` |

`ENVIRONMENT_TASK_PROVIDER_CREDENTIAL_KEY_SETS` exports this list. A server test
checks every set against the names that the Runner forwards to each provider. Every value
is non-empty and contains no NUL byte. The `provider` always matches the
Runner harness of the task. Set the variables in the environment of the Runner
process. The Runner gives each variable only to its provider.

For `copilot` and `antigravity`, also set `PAPERCLIP_ACPX_CREDENTIAL_BINDING`
in the Runner environment. Its value is this JSON object, with the provider as
`agent`, its variable names as `names`, and the normalized session ID of the
task's PRP identity:

```json
{"schema":"paperclip.acpx_credential_binding.v1","agent":"copilot","sessionId":"<normalizedSessionId>","names":["COPILOT_GITHUB_TOKEN"]}
```

The Runner refuses a Copilot token or a Gemini API key without a matching
binding. For `antigravity`, the Runner also removes every other `GOOGLE_*` and
`GEMINI_*` variable before it starts the provider, so a configured variable
cannot redirect the key.

For a saved Google sign-in, install the canonical OAuth document in a private
task-owned file (mode 0600) and pass its absolute path to Runner in
`PAPERCLIP_ACPX_AUTH_JSON_FILE`. The ACP server uses
`antigravity-acp/acp_token.json`. The unified CLI uses
`antigravity-cli/antigravity-oauth-token`. Runner observes the native file and
writes refresh-token changes back to the bound file before notifying Core.

<a name="source-doc-plugins-plugin-environment-tasks--configured-environment"></a>

#### Configured environment

An agent can have environment variables from its execution environment, its
own configuration, its project, and its routine. Core resolves secret
references for each run. It sends the result only to a provider whose
`description` result has `configuredEnvironmentVersion: 1`. An older provider
gets no new fields, and the run continues without the variables. Core writes a
run log line that names the variables it did not set.

- `submit` has `configuredEnvironment`. Set the variables in the Runner's
  process environment. Add their names to `PAPERCLIP_CONFIGURED_ENV_KEYS`. The
  Runner then gives them to every provider process.
- If a variable has the same name as a variable that the provider sets for its
  own launch, use the provider's value. Do not fail the task.
- The values are transient secret input. Do not save them in task state, lease
  metadata, journals, or logs.
- A retained Runner keeps the environment that it started with. Core includes
  the values in its process reuse key. When a value changes, Core starts a new
  task. It does not resume the retained Runner.
- A session handoff starts a new Runner, so its `resume` has
  `configuredEnvironment`.
- A provider that also returns `resumeLaunchInputsVersion: 1` gets
  `configuredEnvironment` on every `resume`. See "Release and resume".

A driver can declare `protectedEnvironmentKeys` in the manifest. These are the
variables that the driver always sets on its tasks. Core rejects a protected
variable in the configuration of an agent or environment that uses the driver.
In other places, such as a project or routine, Core saves the variable and
returns a `protected_environment_variable` notice that names the environments.

<a name="source-doc-plugins-plugin-environment-tasks--release-and-resume"></a>

#### Release and resume

`release` ends Core's active use of an exact, settled Runner session. Core calls
it only after the turn, required events, journal writes, tool results and turn
cleanup have settled. The provider verifies the six-field `identity` and refuses
stale, busy or unsettled requests. `released` does not cancel work or replace
`stop`, `complete`, `archive_state` or the allocation's `environmentReleaseLease`.
Hosts should retain reusable resources when capacity allows, but can reclaim
them under retention and capacity policy. Release guarantees neither retention
nor physical termination. The same contract applies to Codex and ACPX, with no
same-process-ID guarantee.

`resume` requests that same logical session using the source `identity` and a
fresh `bootstrapTicket`. Both operations retain the outer request's authorized
company, environment, task, lease and run scope. Resume requires an authenticated
current claimant run and lease; reject a null `runId`. Verify the source, account,
workspace and current authority before installing the ticket or reserving reuse.
The ticket is bounded transient authentication input, as on submission. Never
copy its bytes into status, metadata, logs, results or durable replay records.

A provider can return `resumeLaunchInputsVersion: 1` from `describe`. Core then
adds the launch inputs of `submit` to every `resume`, with the same values and
rules as on `submit` for the claimant run:

- `credential`, when Core would add `credential` to `submit`. Core resolves it
  for the claimant run's selected account, so the value can be newer than the
  credential that started the Runner. When Core has no credential for the task,
  `resume` has no `credential`.
- `configuredEnvironment`, when the provider also returns
  `configuredEnvironmentVersion: 1`.

An older provider gets no new fields. A session handoff keeps its existing
fields.

- A provider that must start the Runner again to resume the session, for example
  after it moved the session to a new sandbox or after a reboot, starts the
  Runner with these inputs, as on `submit`.
- A provider with a live Runner ignores the fields. The running Runner keeps the
  credential and environment that it started with.
- The values are transient secret input, as on `submit`. Do not save them in
  task state, lease metadata, journals, logs, results or durable replay records.

A provider can return `resumeRelaunchedRunnerVersion: 1` from `describe`. Core
then adds `relaunchedRunnerVersion: 1` to every `resume`. With this field, a
provider that must start the Runner again can start it on a different Runner
build. Use a build whose version can read the parked Runner's state: the same
version, or a newer semantic version. A prerelease is older than its release.
Report that build as `runner: { version, digest }` on the `resumed` result.
Core accepts the build only when its version can read the parked state. Core
then expects that build when the Runner authenticates. Core treats any other
build as `unavailable`. Without `relaunchedRunnerVersion`, start the Runner
again only on the parked build, and do not add `runner` to the result. Older
strict Core schemas reject `resumeRelaunchedRunnerVersion` in a description, so
advertise it only to a Core version that supports it.

A provider can return `resumeIdentityVersion: 1` from `describe`. Use it only
for a provider that stops a released Runner, so that every `resume` starts the
Runner again. Core then rotates the session to the claimant run before it calls
`resume`, and adds `runner: { runId, turnId, itemId }` to `resume`. These are the
claimant run's identity fields. The other identity fields do not change. With
this field, the provider must:

- Move the source Runner state (`runner-state.json`) out of the Runner state
  directory into an archive, so that the Runner creates new state.
- Start the Runner as the claimant identity with the fresh `bootstrapTicket`.
- Return `runner: { version, digest }` on the `resumed` result.

The provider is the authority on whether a park exists. It relaunches only from
the source's settled cut, and Core does not check that cut again. That cut is the
`suspended` lifecycle, or the `ready` lifecycle with an empty outbox, every event
acknowledged and no command in progress. Core resumes on the assumption that the
source parked. When the task has no park of that source, return `unavailable`
once nothing runs for the task, and Core starts a fresh task from the saved
session. Otherwise Core sends one ordinary `run.attach` with no authority
hand-off. A retry with the same source, ticket
and `runner` must return the original result and must not start a second
Runner. Without `runner` on `resume`, keep the claimant handover above.

Core prepares the claimant run before this `resume`: its `prepare` has
`priorIdentity` set to the released source, and the released task is not yet
claimed. Core also takes this path when it recovers a released task after a
Core restart, if it recorded the build the task was released on and the
session's process configuration has not changed. A provider must then accept
that `prepare` without state it kept in memory before the restart.

While a released task can still be resumed, its `status` must report
`executionStopped: false`, even when its Runner process is stopped. Core
replaces a reused task whose `status` reports a stop, and then cannot resume
the released session on it. Report the stop only when the task can no longer
resume.

The `resume` result has a closed `outcome`:

- `resumed`: the same logical session is exclusively reserved for this claimant,
  atomically against eviction and competing claims. Core obtains `connection`,
  authenticates with the fresh ticket and performs ordinary `run.attach` with its
  new identity. No new turn is permitted before attachment succeeds.
- `unavailable`: the host knows reuse is impossible, for example after eviction.
  Core may select ordinary recovery, preserving its authorization, credential,
  workspace and stop checks. This is not proof of physical termination.

Source mismatches, authentication failures, conflicting claimants, transport
failures and ambiguous claims remain errors. They must not become `unavailable`,
authorize replacement, or silently create a new logical session.

One release episode is allowed per exact source identity; ordinary `run.attach`
rotates authority before a later release. Release retries replay the original
result without releasing a resumed owner again. Resume retries with the same
source, claimant and ticket reconcile the same claim and original outcome.
Changed claimants or tickets conflict. A lost reply requires reconciliation,
not a replacement ticket or an assumption of eviction. Preserve replay fencing
after reclamation so delayed requests cannot change a newer owner.

Advertise `releaseResumeVersion: 1` from `describe` only when both operations are
implemented. Core must check it before use. Absence keeps the existing lifecycle;
warm or source recovery capabilities do not imply support. Older strict Core
schemas reject this description field, so coordinate advertisement with a
compatible Core version.

Core uses this pair only for explicitly supported warm tasks with a selected
account. It releases after the turn's required events, tool results, journal
writes and cleanup have settled. It keeps the exact session busy until the host
confirms release and Core records that source. Existing tasks without the
capability retain their ordinary warm lifecycle.

Before release, Core stops connection pings and reconnect work while keeping the
existing receive/ACK path open. A confirmed release closes the route and stops
its idle polling. An ambiguous release stays with the original run for bounded
reconciliation. It cannot pass to a new run's task scope. Cancellation or an
expired reconciliation budget uses ordinary host stop and physical cleanup;
it does not change an already completed business result.

Resume first checks the new run's account, credential revision and project
scope. It uses one fresh transient ticket, preserving that exact ticket through
ambiguous replies. Core authenticates the source before warm readiness, provider
preparation and ordinary `run.attach`; no new turn can pass that handover.
Generic RPC errors do not prove refusal or permit a new ticket, reconnect or
turn replay. A known `unavailable` result still requires ordinary physical
cleanup. Transparent cold fallback remains a separate qualification requirement.

A normal Core cache timeout detaches only Core's quiet local owner. The host
keeps its retained resources under its own retention policy. Core keeps no
record of a release beyond that owner. The transport returns the exact source
after the host's release receipt. Core checks it against the attached run,
session, Runner and lease, and only then marks its owner released. An invalid
source receipt keeps cleanup under the same owner until physical retirement
finishes. A later run resumes the source Core restores from its controller
checkpoint, on the lease's current task only, and the provider answers from its
own park record. Raw tickets are never stored.

When graceful host eviction has saved a suspended session and Core has recorded
physical stop, a later allocation can use ordinary `resumeFrom` recovery. Core
checks the old task, source identity and current scope before detaching a cached
released controller. Cached and detached paths then use the same retained-state
checks. Missing state, a foreign identity or an unsettled checkpoint refuses
continuation; Core does not replace the provider session on that refusal. This
covers eviction before allocation and stopped-task inspection during `describe`.
A later loss during claim still needs reconciliation. Abrupt process death without
a suspended checkpoint remains a separate recovery path.

These Core paths do not advertise the capability or opt ordinary tasks into a
private host channel. Existing durable lease and plugin-worker idle checks still
apply; retaining a released Runner does not by itself make a tenant safe to sleep.
Provider recovery, bounded host retention and deployment qualification are still
required before activation. Recovery from a Core crash
between claim and source authentication is not qualified by this integration.

<a name="source-doc-plugins-plugin-environment-tasks--startup-stages"></a>

#### Startup stages

While the host waits for one of your task operations for a run (for example
`prepare` or `submit`), your worker can tell the board which startup stage the
task is on:

```ts
await ctx.environmentTasks.reportStartupStage({ taskId, stage: "starting_environment" });
```

The stages are the shared `RUN_STARTUP_STAGES`. The host also tracks the run's
stage from its own steps. Your report shows instead of the host's stage until
the operation returns, and it may name an earlier stage, such as a stopped
machine starting during `submit`. The host ignores a report outside such an
operation, for a task your plugin does not own, or after the agent turn has
started. A report never fails the operation, so call it best effort. It
requires `environment.drivers.register`. An older host does not have the
method, so catch and ignore its error.

<a name="source-doc-plugins-plugin-environment-tasks--error-codes"></a>

#### Error codes

Core does not read the text of a task error. To report a failure that Core can
act on, throw `PluginEnvironmentTaskError` with a code from
`ENVIRONMENT_TASK_ERROR_CODES`. The SDK sends only the code as structured RPC
error data.

| Code | When to use it | Core behavior |
| --- | --- | --- |
| `runner_revision_mismatch` | The installed Runner does not match the revision that the plugin launches. Throw it from `describe` or `submit` before you prepare or start a task. | A run that has not started provider work is retried for up to 10 minutes. Agent verification checks again every minute. The task is not blocked during this wait. |

```ts
import { PluginEnvironmentTaskError } from "@paperclipai/plugin-sdk";

if (installed.revision !== expectedRevision) {
  throw new PluginEnvironmentTaskError("runner_revision_mismatch");
}
```

Any other error stays an ordinary setup failure. The source refusal diagnostic above is separate: it uses its own envelope and does not authorize a retry.

<a name="source-doc-plugins-plugin-environment-tasks--launch-preparation"></a>

#### Launch preparation

A provider can return `launchPreparationVersion: 1` from `describe`.
Core can then send the `prepare` operation before `submit`.

The requirements contain the provider, model, policy, run identity, instructions,
and runtime context. They do not contain provider credentials or executable
choices. By default, during version 1 `prepare`, Core makes each instruction
and skill bundle readable at its `bundle.rootPath` on the plugin worker host.
This includes the selected version's relative files and executable bits, even
on the first call with an empty cache. Core owns the source and its storage.

The plugin treats these paths as read-only. It resolves the files for its
execution environment during preparation. It must not assume that the paths
remain available after the call. If a source is unavailable, fail preparation
instead of substituting a newer version or dropping the assignment.

The result contains a configuration ID, requirements digest, and provider
descriptor. The schema is `paperclip.runner.launch-requirements.v1`.
The digest is SHA-256 over the requirements JSON. Sort object keys in lexical
order at every level. Keep array order. Omit absent optional fields.
The execution owner must preserve Core policy and resource assignments.

Preparation must be idempotent for the task and requirements. The plugin owns
configuration storage and cleanup. A late preparation result must not authorize
execution after cancellation. The `submit` operation can reference the saved
configuration with `preparedLaunchId`.

Recovery can supply the prior prepared result. Recovery within the same run
must use the same configuration. A different run supplies its current
requirements. A saved task ID in `resumeFrom` requires the same retained-session
authority as submission.

Core requires preparation version 1 for native plugin execution. It validates
and saves the result before it submits its configuration ID.

<a name="source-doc-plugins-plugin-environment-tasks--optional-skill-archive-delivery"></a>

##### Optional skill archive delivery

A task driver can declare `kind: "environment_driver"`, `supportsTasks: true`
and `runtimeSkillPackagesVersion: 2` for compact offers or `1` for full
projected inventories. Keep the existing `launchPreparationVersion: 1`
handshake. Check `operation.assets.version` on each `prepare`. Without
`assets`, use the original directory contract. Update Core and the worker
before enabling version 2.

Core selects and authorizes pinned versions for this company and run.
The SDK exports `PluginEnvironmentTaskAssets` and `environmentTaskAssetsSchema`.
Delivery data is outside `requirements` and never changes the launch digest.

- Directories and v1 package entries include the projected manifest in
  `files`. Each file has a relative `path`, `size` in bytes, lowercase
  hexadecimal `sha256` and numeric read/execute `mode`. Skill order matches
  `requirements.runtimeContext.skills`.
- A v2 package entry has only `package`. Use the projected `digest` to
  identify an installation and `archiveSha256` to identify reusable bytes.
  Two entrypoints can share an archive and have different projected digests.
  If an installation is missing, rebuild it from a verified archive and
  inventory or request the whole archive. A change never requires a delta.
- An entry with `rootPath` is a readable directory on the worker host.
  Instructions, inline versions and partial selections that would disclose
  other files use directories. These can coexist with packages.
- An entry with `package` has no guaranteed directory. Its reference binds
  `index`, `versionId`, projected `digest`, `fileCount` and `totalBytes` to
  the selected bundle. `archiveBytes` and `archiveSha256` identify the compressed
  bytes. A single archive can serve several projections.

On a cache hit, finish preparation and return `prepared` as usual. If any
archives are missing, return a single request before committing preparation.

```ts
const missing = assets.skills.flatMap(skill =>
  "package" in skill && !verified.has(skill.package.archiveSha256)
    ? [skill.package.index] : []);
if (missing.length && !assets.archives) {
  return { kind: "missing_skill_packages", taskId, missing };
}
```

Core accepts distinct positions from this offer only. It repeats `prepare`
with the same task and requirements and an `assets.archives` array. Each
distinct requested digest has one read-only worker-host `path` and its
`archiveSha256`. Match by digest. A recovered slot can instead switch to a
directory for the same pinned version. An empty array is final too.

In v2 each delivered archive includes one `files` inventory shared by all
its entrypoints. Paths are relative to the archive tree after stripping
`files/`, before any wrapper or policy projection. Check each member against
this inventory. Use the wrapper and policy from each offered reference.
Retain the inventory with the verified archive if you cache it. A missing
inventory is a cache miss. No archive inventory is sent on a hit.

Both calls share the preparation deadline. Use all paths only during the
call. Copy any bytes needed later to storage scoped to this tenant.
On retry, inspect the new offer even if a previous reply was lost.
Core cancels outstanding package downloads when preparation stops. If the
driver withdraws support between selection and dispatch, Core installs the
pinned directories before calling the worker without an offer. If that
installation fails, Core stops before the worker call.

Verify compressed size and SHA-256 before use, including after a cache read.
A bad cached copy is a miss. Fail preparation if delivered bytes are invalid.
Use a private staging directory in the execution environment. The v1 gzip
tar contains regular files under `files/`. Strip that prefix. Reject links,
duplicate or escaping paths, and content outside the admitted manifest and
size bounds. For a repository package, put the tree under
`.paperclip-repository/`, write `wrapper` as UTF-8 `SKILL.md`, and copy the
optional repository-relative `policy` to `agents/openai.yaml`. Preserve the
manifest modes and publish only the selected projection. The
[Runner archive contract](../AGENTS-AND-RUNS-2.md#source-doc-runner-launch-preparation) uses the same
package format. Core retains all storage access.

<a name="source-doc-plugins-plugin-environment-tasks--stopped-source-fields"></a>

##### Stopped source fields

A `describe` response can include `codexSourceRecoveryVersion: 1` and
`acpxSourceRecoveryVersion: 1`. Core accepts these fields for compatibility and
does not use them. Core does not prepare or submit a predecessor's launch under
a later run.

<a name="source-doc-plugins-plugin-environment-tasks--launch-authentication-validation"></a>

#### Launch authentication validation

Declare `projectAuthCheckVersion: 1` in `describe` for each native task launch.
For a new task, Core reads this flag from the same description it uses to set up Runner.
Core calls `check_project_auth` after preparation and before credential transfer.
The request names the configuration ID, provider, and authorized project IDs.
It contains no credential.

A trusted provider can instead return `projectAuthCheckAtSubmit: true` in its
`prepared` result. Core then skips the separate check. This flag delegates the
check to submission; it does not claim that preparation checked authentication.
The provider must validate the effective configuration and current project grants
inside `submit`, before it installs credentials on the execution host or starts
the task. It must reject conflicts and changed preparation before those effects.
Core pins the configuration, provider, and project set on the lease and checks
them again at dispatch. A new preparation invalidates that scope. Providers that
omit the flag keep the separate check. The flag requires a Core version that
supports it; older strict result schemas reject it.

The plugin must check the effective configuration for that prepared launch.
Reject project settings, parent settings, helper commands, or environment routing
that can replace the selected account or redirect its credential.
Keep the checked configuration fixed until submission. If the configuration can
change, reject submission and require new preparation and validation.

Return `project_auth` with the same configuration ID and provider.
Set `allowed: true` only after the checks pass.
Core saves this result on the task lease. Core requires the exact configuration,
provider, and project set before each submission.
A new preparation or check removes the prior validation. A failed check does not
authorize credential transfer. The dispatch update also checks that validation
has not changed while Core waited for database work.

<a name="source-doc-plugins-plugin-environment-tasks--retained-checkpoint-operations"></a>

#### Retained checkpoint operations

`read_state` supplies the exact durable identity and an optional `resumeFrom`.
`archive_state` supplies the prior identity, a 24-character lowercase hexadecimal
archive key, and `resumeFrom`. Both return `state` with the task ID and Runner
state object. They do not accept a filesystem path.

Core authorizes retained sources with the same checks as preparation and launch.
The plugin must read only that task's state. Archive must require process
termination and exact suspended identity. It must return the same archived state
on retry. It must keep the provider session files. Return an error when the state
is absent or its identity differs. Do not return credentials or environment values.

<a name="source-doc-plugins-plugin-environment-tasks--lease-authority"></a>

#### Lease authority

Core calls `environmentRuntimeService.task` with a company ID, a saved lease ID,
and an operation. It derives the plugin and driver from the lease. A change to
the environment configuration cannot redirect cleanup to a new provider.

Before preparation or submission, Core checks the active lease, run, issue, and every project
in the company. It checks the submitting run ID separately from a retained PRP
identity. Session reuse requires the same agent, environment, workspace, and
provider. Checkpoint resumption also requires a retained source task and proof of termination.
Opt-in Codex warm reuse instead hands off the same retained process through an
atomic lease transition and an exact, authorized `priorIdentity` preparation.

An internal setup probe can use a private, time-limited lease without a run row.
Core checks the saved probe identity, rejects project mounts, and limits the
Runner lifetime to the remaining probe time.

<a name="source-doc-plugins-plugin-environment-tasks--failure-and-cleanup"></a>

#### Failure and cleanup

A failed submission reply does not prove that the task failed to start.
Core saves the dispatch marker before it calls the worker. Retry against the
same task ID. Do not allocate another task to resolve an uncertain reply.

An accepted stop does not prove termination. Set `executionStopped: true`
only after the Runner and all descendants have stopped. A terminal phase alone
does not permit Core to release execution authority.

Core binds each Runner owner to the physical task ID returned by its description.
An old owner cannot follow a changed lease to stop or complete its replacement.
Late stopped-state, retained-session and credential-handoff writes must still
match that same physical task. A new owner can clean up the replacement.

Core fences new submissions when cleanup starts. It stops the saved task,
checks termination, saves credential results, and completes the task before it
releases or destroys the environment lease. An uncertain result leaves a saved
lease for the cleanup sweep. Cleanup can use that lease after the environment
or run row is deleted.

<a name="source-doc-plugins-plugin-environment-tasks--credential-writeback"></a>

#### Credential writeback

Account selection and credential revision have separate identities. Keep the
selected account fixed for the task. A credential result of `null` means that
cancellation prevented task admission. It must not mean that an export failed.

Core saves the account grant, secret reference, and session epoch on the lease.
It saves no credential bytes or temporary path in lease metadata. After process
termination, it can recover a Codex or Google sign-in refresh even if Core
restarted. It uses the existing account comparison and secret service. A
revoked grant, replaced account, or changed session epoch discards the old
refresh.

For a Google sign-in sent as an `auth-file`, return the current private file
with `provider: "antigravity"` on both live and final export. Core accepts a
rotation only while the original grant and saved credential generation still
match. Previously admitted `provider-env` sign-ins retain their stopped export
and Google account verification.

Keep file synchronization and backup outside this API. The provider must retain
recoverable credential state until task completion succeeds.

<a name="source-doc-plugins-plugin-environment-tasks--native-environment-test"></a>

#### Native environment test

The agent environment test can use a task-capable plugin environment. Core
creates a short-lived probe lease with a private run and session identity.
The probe has no project mounts or task tools. It prepares the launch, checks
authentication routing, and verifies the Runner and provider hello exchange.
A passing result requires confirmed cleanup. This test does not enable
heartbeat dispatch to plugin environments.

<a name="source-doc-plugins-plugin-environment-tasks--copilot-account-test"></a>

#### Copilot account test

`copilot_metadata` accepts the selected token and an optional model ID. Core
permits it only on an active private setup lease. The provider must use the
verified Copilot metadata client. It must send no prompt and use no project
workspace or tool server. Return the metadata and `executionStopped: true` only
after the probe and its descendants stop. A lost reply keeps the task available
for `stop`, `status`, and `complete`. Core checks the profile and model before
it accepts the account. Do not store the token in task metadata or logs.

A native hello probe requires a managed AI connection and an isolated Runner home.
Without them, the probe fails the `ai_connection_required` check before Core
acquires a lease or calls a task operation. See
[Managed AI connection required](#source-doc-plugins-plugin-runner-execution--managed-ai-connection-required).
Only Core can supply the selected account identity and local credential home.

<a name="source-doc-plugins-plugin-environment-tasks--fresh-attempts"></a>

#### Fresh attempts

A workspace provider opts in with `workspaceProvider.freshWorkspaceVersion: 1`.
A task environment also declares `environmentDrivers[].freshWorkspaceVersion: 1`
and returns `freshWorkspaceVersion: 1` from `describe`.

Core supplies a server-authorized `fresh` intent on workspace preparation and on
launch-related task calls. `attemptId` is stable across interrupted preparation.
`previousWorkspaceId` identifies retained storage; it is not permission to change
or remove it. The provider prepares a new working directory from the authorized
source and base. It may share repository objects or other immutable storage.
Core does not require a particular Git or filesystem layout.

`recoverySnapshots` contains verified, Core-staged archive and manifest files.
Each file descriptor contains a trusted host path, SHA-256, and byte size. These
paths are host-authored transfer sources, never user-supplied paths or URLs.
Providers verify the bytes and safely materialize each snapshot separately at
`.paperclip-recovered/<operationId>` beneath the new working directory. Preserve
file links safely and include provenance. Never overlay recovered files onto the
clean working tree or overwrite an earlier attachment. Core includes those
relative attachment paths in the new attempt's continuation context.

A provider reconciles the same attempt and workspace identity after an ambiguous
reply. It must not replace the failed workspace or allocate another workspace
when preparation is repeated. Providers without this version remain unavailable
for fresh attempts; ordinary preparation and reuse retain their existing contract.

Core keeps transfer files while preparation is uncertain. Confirmed task completion
and provider workspace removal release these disposable copies. The descriptors
remain stable: a later preparation downloads the same verified files again.


<a name="source-doc-plugins-plugin-environment-tasks--task-workspace-files"></a>

#### Task workspace files

Core uses `read_file` for `call_api` file uploads and `register_deliverable`
when a plugin owns execution and advertises `workspaceFileReadVersion: 1` in
`describe`. The request includes the submitted Runner identity,
validated project IDs, a canonical relative or absolute path, and a byte limit (at most 10 MiB).
The provider resolves paths within locations granted to the active task. Relative
paths resolve from its prepared workspace. Absolute paths can select another
granted location such as agent home, but never a supervisor path or another
agent's files. Core does not prescribe provider filesystem layout.

The provider must reject inactive tasks, path escapes, symlinks, hard links,
non-regular files, protected credentials, oversized files, and files that change
while being read. Return canonical base64, byte size, and a SHA-256 digest in a
`file` result for the same task. Core validates the result and rechecks authority
before publishing it. Deliverables additionally verify the caller's expected
size and digest. Providers without this operation fail closed; Core never falls
back to reading remote paths on the server. Existing artifact uploads are unchanged.

Core uses `write_file` for `download_artifact` when a plugin owns execution and
advertises `workspaceFileWriteVersion: 1` in `describe`. Without it, the run is
not offered `download_artifact`. The request carries the same submitted Runner
identity and validated project IDs as `read_file`, a canonical workspace-relative
path (absolute paths are invalid), canonical base64 bytes, their byte size (at
most 10 MiB) and SHA-256 digest, and a `mode`:

- `create` makes the file only when the path is absent. Write to private staging
  in the same directory, verify the size and digest, and publish without
  replacing anything, so a partial file is never visible at the path. When a file
  is already there, answer `identical` if it holds exactly these bytes, otherwise
  `conflict`, and leave it untouched.
- `verify` writes nothing. Answer `identical`, `conflict`, or `missing` for the
  file now at the path. Core uses it to settle a retried call whose earlier
  outcome is unknown, so treat `missing` as final: serialize `write_file` per
  task and path, and answer `verify` only after every earlier `create` for that
  path has published or can no longer publish. A `create` that outlives Core's
  call (for example after a timeout) must still be fenced this way, for example
  by holding a per-path lock through publication or by cancelling the earlier
  write before answering.

The parent directory must already exist. Reject inactive tasks, path escapes,
symlinks anywhere on the path, non-regular files, `.git` and Paperclip-owned
paths, and protected credentials, as `read_file` does. For `created` and
`identical`, return the byte size and SHA-256 digest of the file now at the path
in a `file_write` result for the same task. Core verifies them against the
request and rechecks the run's authority before and after the transfer. Any
other failure is reported to the agent as an unconfirmed install that it can
retry with the same identity.

<a name="source-doc-plugins-plugin-environment-tasks--supported-adapters"></a>

#### Supported adapters

A task driver (`kind: "environment_driver"` with `supportsTasks: true`) lists
the adapters it runs in `supportedAdapters`. Support is all or nothing: a listed
adapter that has a Paperclip sign-in (Claude, Codex and Grok today) must also be
signed in on the driver, so the manifest must declare `supportsLoginPty` and
`creationOperationVersion: 1`. Core checks the running worker for every method
each listed adapter needs: `environmentTask`, `environmentAcquireLease` and
`environmentReleaseLease` for every adapter, the login methods for a sign-in,
and `loginPtyReadCredential` for a sign-in that saves a file. It removes an
adapter whose methods are missing and logs it. Core refuses to save an agent
whose harness the environment's driver does not list, and the adapter list shows
that harness as unavailable there. A driver without `supportedAdapters` keeps
the earlier behavior: every Runner harness, Claude sign-in, and Codex sign-in
when the worker reads credentials back.

An environment driver that can allocate a dedicated sign-in sandbox may also
declare `supportsAgentlessLogin: true`. Core can then acquire a
`purpose: "login"` lease without an agent ID, including for a company's first
connection. The driver scopes the login and its cleanup to that allocation.
`requiresAgent` continues to govern ordinary agent provisioning.

A plugin can set an ordered `loginDriverPreference` array on its manifest.
Use distinct keys of its own login-capable environment drivers. Starting a login
on that plugin selects an active environment available to the company whose
running driver supports the harness. Within one driver the requested environment
wins, then environment ID breaks ties. Agentless drivers use no agent disk.
Core skips computer targets without an eligible agent for the caller. An empty
selection fails before login starts. Lease acquisition, credential readback,
and cleanup use the selected environment; a provider failure never starts a
second login. Task and workspace routing continue to use the task environment.
In New Agent setup, sign-in can use a sandbox or another eligible computer
while the draft computer prepares. Tests that use the draft computer wait for it.

<a name="source-doc-plugins-plugin-environment-tasks--login-allocations-on-an-existing-computer"></a>

#### Login allocations on an existing computer

A login-capable environment driver can host authorization on a saved agent's
computer. Core checks the company, environment, agent lifecycle, manifest, and
live worker hooks before acquisition. Managed AI Connection requests can omit
the agent ID so Core selects an eligible agent from the company and environment.
Core uses that ID throughout the login. The chosen agent is a transport target
and the signed-in account retains its own owner and agent grants.

Core acquires this resource with `purpose: "login"`, the fixed command key, and
an absolute expiry. The returned lease must attest an expiry no later than that
deadline. Drivers must declare `creationOperationVersion: 1` and expose the live
`environmentAcquireLease`, `environmentInspectLease`, and `environmentReleaseLease`
hooks so Core can acquire, recover, and clean up the allocation.
Core does not submit a Runner task or mount project volumes.
The plugin keeps the computer binding in durable lease metadata. PTY close stops
and detaches the terminal while preserving its result. Lease release/destroy
removes only the login resources after Core commits the credential or ends the
attempt. It must preserve the computer and unrelated tasks.

The provider may assign a lease ID different from Core's creation operation ID.
Inspection by `creationOperation` must return that exact allocation as
`creationLease`, with its provider ID matching the observation envelope, so a
lost acquisition reply still reaches the existing cleanup path.

Claude uses the existing setup-token output parser. Codex and Grok save an
`auth.json`, which Core reads with `loginPtyReadCredential` using the
allocation's command key; the result is `{ kind: "auth-file", content }`. All
three retain the existing owner-bound credential completion and durable cleanup. A restart
interrupts an unfinished login; it does not resume the terminal.

---

<a name="source-doc-plugins-plugin-runner-execution"></a>

## Plugin Runner execution

来源 `doc/plugins/PLUGIN_RUNNER_EXECUTION.md`

<a name="source-doc-plugins-plugin-runner-execution--plugin-runner-execution"></a>

### Plugin Runner execution

Core can run `paperclip_runner` tasks in a plugin environment.
The plugin owns the execution host and its files.
Core owns run identity, selected policy, assigned tools, and the PRP journal.

<a name="source-doc-plugins-plugin-runner-execution--managed-ai-connection-required"></a>

#### Managed AI connection required

A task-capable environment runs only agents with a managed AI connection.
Core does not use an account installed on the plugin's execution host.
Before it acquires a lease or calls the plugin, Core fails a new run that has
no managed AI connection. A `homeMode: "preconfigured"` Runner home does not use
the agent's AI connection, so Core refuses it in the same way. The run fails as
`configuration_incomplete` with reason `ai_connection_required`. The task is
blocked with a notice that names the fix: choose an AI connection, or switch to
an isolated Runner home. Agent verification applies the same rule before it
resolves the probe target, so it acquires no lease. The agent Test route also
checks before it resolves secrets or allocates a test target. A setup probe without a
managed AI connection, or with a preconfigured home, fails the
`ai_connection_required` check and calls no task operation. Verification then
waits for the configuration to change.
A resumed native run keeps the contract it was admitted under.

<a name="source-doc-plugins-plugin-runner-execution--required-hooks"></a>

#### Required hooks

Set `supportsTasks: true` on the environment driver.
Declare the `environment.drivers.register` capability.
Implement these hooks:

- `onEnvironmentAcquireLease`
- `onEnvironmentTask`
- `onEnvironmentReleaseLease`
- `onEnvironmentDestroyLease`

Task execution does not require `onEnvironmentExecute` or
`onEnvironmentRealizeWorkspace`. The task API has no shell command. Use a separate
workflow to install agent files. Providers that advertise `workspaceFileReadVersion: 1`
can return task output files through the bounded `read_file` operation for
attachments and deliverables. Providers that advertise `workspaceFileWriteVersion: 1`
let Core install verified API artifacts (`download_artifact`) into the task
workspace through the create-only `write_file` operation.

Core supports per-turn workspace sessions with Codex, OpenCode, and ACPX.
OpenCode and ACPX require the existing qualified provider profiles.
Workspace-free providers are not supported here. Drivers opt into warm retention through `warmTaskVersion: 1`. Core prefers warm execution for new task runs on capable drivers, including ACPX; existing provider admission still determines which harnesses the driver supports.
The plugin owns project workspace preparation. Core does not prepare or reuse
a Core Git worktree for a task-only environment.
Selecting a plain task directory does not add redundant default configuration.
Retaining that directory does not itself change the run configuration.
For plugin-backed project storage, Core uses the workspace provider contract.
The storage plugin must also provide the selected execution environment.
Its declared workspace modes and strategies remain in effect.
Core passes the pinned workspace binding with each task operation.
Core rejects configured workspace services for task-only environments.
Fresh retries that import retained files are not supported for plugin storage.
An agent-owned workspace cannot move to another agent or environment.
Core also rejects reuse of a local workspace in a task-only environment.
Keep its original owner, or use the workspace storage provider contract.

<a name="source-doc-plugins-plugin-runner-execution--prepare-and-launch"></a>

#### Prepare and launch

1. Return an opaque task ID from lease acquisition as `providerLeaseId`.
2. Return the installed Runner version and SHA-256 digest from `describe`.
3. Return `launchPreparationVersion: 1` from `describe`. Core describes a new
   task before it reads the saved state of an earlier task through it.
4. Handle `prepare` with the [launch preparation contract](../AGENTS-AND-RUNS-2.md#source-doc-runner-launch-preparation).
5. Save the result under its configuration ID.
6. Handle `submit` with that ID in `preparedLaunchId`.
7. Return an authenticated WSS endpoint from `connection`.

Preparation must not start a process. It must preserve Core's provider, model,
policy, instructions, and resource assignment identities. Resolve assigned
resources to execution-host paths. Use `bindRunnerLaunchResources` and
`createRunnerProviderLaunch` when the built-in descriptor builder is suitable.

Core checks the returned requirements digest and descriptor before it registers
PRP or submits the task. A failed check does not enable a fallback launch.
Recovery within the same run must return the exact saved configuration.

The plugin supplies executable paths and the provider workspace in the
descriptor. It owns the process environment and account installation.
For example, a persistent computer can use these locations:

```text
HOME=/home/agent
AGENT_HOME=/home/agent/.agents
CODEX_HOME=/home/agent/.codex
instructions=/home/agent/.agents/AGENTS.md
skills=/home/agent/.agents/skills/<name>/SKILL.md
```

These are execution-host locations. Core does not copy the home for each run.
The plugin must declare `projectAuthCheckVersion: 1` for all native tasks.
Core requires an allowed `check_project_auth` result, or a prepared result with
`projectAuthCheckAtSubmit: true`. The latter delegates the check to the trusted
plugin's submit handler before credential installation or task start. The plugin
must reject conflicting project or parent authentication settings. It must keep
the checked configuration fixed until submission. See
[launch authentication validation](#source-doc-plugins-plugin-environment-tasks--launch-authentication-validation).

Core sends authorized project IDs, the PRP identity, launch limits, and the
bootstrap ticket through `submit`. It does not send a process command.
The plugin must submit each task at most once. A lost reply requires status
reconciliation for the same task.

<a name="source-doc-plugins-plugin-runner-execution--credentials-and-tools"></a>

#### Credentials and tools

Core can transfer a selected Codex account, a direct Claude credential, the
API credential of a Grok, Copilot, OpenCode or Google Antigravity connection,
or the Google sign-in of a Google Antigravity connection. See
[typed credentials](#source-doc-plugins-plugin-environment-tasks--typed-credentials).
Codex and Google sign-in refreshes come back through the `credentials`
snapshot. See [credential writeback](#source-doc-plugins-plugin-environment-tasks--credential-writeback).
Other managed routes fail closed until they have a typed credential contract.
A Grok subscription login, Claude provider routing, and an OpenCode gateway
without a key also fail closed.
Do not put credentials in task metadata, journals, logs, or errors.

Assigned MCP tools run through the Core gateway over PRP.
The gateway credentials stay on Core.
The plugin must preserve the MCP binding identity in the prepared context.

Core records credential writeback authority before dispatch.
After process termination, Core saves refreshed credentials before it completes
the task. A failed save retains the task grants for cleanup.

<a name="source-doc-plugins-plugin-runner-execution--stop-and-recovery"></a>

#### Stop and recovery

A terminal phase does not prove process termination.
Return `executionStopped: true` only after the task and its descendants stop.
Return `sessionStateAvailable: true` only when the suspended state remains usable.
Keep retained state when Core completes the task.
Core checks managed plugin workspaces through their storage provider before
completion, including after a restart. Core does not inspect these folders locally.
If this check fails, Core defers the run and continues recovery for other runs.
Core keeps known branch and owner error codes with the repair instructions.

The task contract exposes two checkpoint operations:

- `read_state` returns the exact Runner durable state for the supplied identity.
- `archive_state` moves a suspended Runner authority checkpoint under the supplied
  archive key. It returns the same state on retry. It keeps provider session files.

These operations do not accept paths. Core checks the active lease and retained
source task before it calls the plugin. The existing Runner transport validates
state identity and suspension before it rotates authority.

For controller replacement, Core restores its encrypted PRP journal from Postgres
and reuses the original active task lease. The task owner checks running status
and exact Runner identity, then reacquires the connection. It does not call
`prepare`, `submit`, or `stop`. The running artifact remains pinned even if
`describe` reports a newer installed version. Launch preparation files on the
old controller are not required to adopt an already running task.
The five-minute outage contract and its prerequisites are described in the
[continuity recipe](../OPERATIONS.md#source-doc-testing-native-remote-continuity--replacing-the-main-server).

Core checks company, agent, environment, workspace, driver, and termination
receipts before it supplies `resumeFrom`. Historical controller recovery without
the durable journal first stops and releases the old task. A failed stop prevents replacement.
A new run prepares its current assignments. Provider compatibility checks remain
in the existing backends. Missing or incompatible retained state fails closed.

A driver can refuse a `submit` with `admission_rejected`. Core records the
reason on the lease and fails the run. When the run supplied `resumeFrom`, the
saved session cannot be resumed: the account changed after it started
(`account_binding_mismatch`), or its saved state is unavailable
(`session_state_unavailable`). Core then schedules one continuation in a fresh
provider session in the same workspace, and tells the agent which reason
applied. That run supplies no `resumeFrom`. If the driver refuses it too, or
refuses a run that did not supply `resumeFrom`, the run fails and automatic
retries stop.

<a name="source-doc-plugins-plugin-runner-execution--setup-verification"></a>

#### Setup verification

Core creates a private probe lease with an expiry.
It runs the same describe, prepare, submit, and WSS/PRP path.
The probe checks provider authentication and the selected model with tools denied.
Core bounds Runner lifetime to the remaining probe time.
It then requires suspension, confirmed termination, and task cleanup.
For a new agent-owned computer, the saved-agent lifecycle runs verification
after it saves the agent. Core does not require a computer before this save.

<a name="source-doc-plugins-plugin-runner-execution--verification"></a>

#### Verification

- [Lease and SDK RPC integration](../../server/src/__tests__/plugin-runner-task.integration.test.ts)
- [Real Runner setup and recovery](../../server/src/services/native-runtime/plugin-runner-probe.test.ts)
- [Task ownership and cancellation](../../server/src/services/native-runtime/plugin-runner-task.test.ts)
- [Credential transfer](../../server/src/services/native-runtime/plugin-runner-credentials.test.ts)

The Runner fixture uses a synthetic Codex provider and local sockets.
It does not qualify a deployed plugin, live account, or production WSS proxy.

<a name="source-doc-plugins-plugin-runner-execution--workspace-completion-and-maintenance"></a>

#### Workspace completion and maintenance

When the selected task driver declares `sessionHandoffVersion: 1`, Core
reserves the managed workspace before it acquires the run's task lease. Core
reconciles placement ownership, then passes `taskLease` to the workspace
preparation call. The plugin uses the same allocation for checkout and Runner
admission. Finalization records that placement before calling the plugin and
reuses it on retry. If an interrupted finalization has no recorded placement,
Core retries its original request without placement. This preserves the
operation ID and the provider's established routing for requests made before
this upgrade.

A storage provider can declare `workspaceProvider.workspaceEnvironmentVersion: 1`.
When the run's selected environment uses one of that same plugin's environment
drivers, Core then adds `environment: { id, driverKey, config }` to the run's
`prepare` requests, including verification and fresh preparation. `config` is
the environment's driver config, the same value the driver's acquire receives.
Core omits the field for providers that do not declare the version, for
environments of another plugin or a non-plugin driver, and for requests made
without the run's environment, such as reservation reconciliation, retry
candidate selection, and finalization. The field is
context only: it does not change the operation ID, when Core acquires the task
lease, or the order of workspace and environment work.

Before dispatching preparation for an unbound workspace, Core records the
run and agent, plus the task placement when present. Inspection replays the
saved request. A retry with the same run, agent, and placement uses the same
operation ID. When a retry acquires a different task, Core records its
placement and prepares the same workspace. The provider settles the prior
preparation before using the retained checkout. Reservation reconciliation
uses project Git consent while keeping the original run and agent in the
provider request.

A portable restore uses the durable ownership claim and the same account
identity after a credential refresh or controller replacement. It starts a
new Runner on the target. Run attachment applies the current tools and
runtime configuration to the restored provider session. After a confirmed
workspace transfer, Core can use the same target to start a new conversation
when its session compatibility check requires one. The new conversation
starts without the prior provider checkpoint, and the ownership claim
continues to fence the source.

A storage provider can declare `workspaceProvider.workspaceVerificationVersion: 1`.
Before creating a fresh workspace for an admitted Retry, Core may send the
original task-owned workspace's `prepare` request with `verifyExisting: true`.
Core sends verification through `workspaceOperation` with a 10-second
deadline and a 12-second RPC timeout. Drivers with task placement receive the
selected run's `taskLease` before Core describes the Runner task. Use that lease
to select the same execution placement for verification and later preparation.
The provider must verify a completed checkout without creating or fetching
one and return `prepared` with `created: false`. Core checks prior writer
settlement and continues normal preparation on the retained workspace after
verification. Return the workspace failure reason `binding_mismatch` for a
definitively missing or invalid checkout. Core can then release the verification
lease and use the authorized fresh retry fallback. Transport failures and
timeouts keep the current checkout decision retryable. Local workspaces use the same ownership and writer
checks with Core's existing local Git verification.

A storage provider can declare `workspaceProvider.finalizationVersion: 1`.
Core then sends `workspaceOperation` with `operation.kind: "finalize"`, the retained
binding, lifecycle generation, and originating `runId` and `agentId`. The operation
must verify workspace identity and make the run's retained writes durable before
returning `{ kind: "finalized", headSha, branchName }`. Git workspaces must still
report the assigned branch. Non-Git workspaces return null Git fields.

Completion permits dirty, untracked, ignored, and unpublished work. It does not
prove remote recoverability or authorize deletion. The provider chooses how to
meet this contract; Core does not prescribe a VM, filesystem, or Git layout.
Core gives completion a 30-second deadline. An unavailable execution host or an
unconfirmed durability barrier must fail retryably, never return success.
Recovery receives the original run and agent context.

The existing agent-independent `inspect` and `remove` operations continue to
protect storage maintenance. Providers that do not declare finalization version 1
retain the inspection-based completion path. No stored binding migration is required.

A provider whose inspection cannot prove merge ancestry may declare
`workspaceProvider.supportsMergeAncestry: false`. Omission preserves the existing
ancestry inspection behavior. For an opted-out provider, automatic cleanup uses
its latest successful finalization HEAD as a hint for destination-aware GitHub
checks. It discovers associated PRs without requiring a recorded work product.
A direct ancestry proof or a merged PR with the exact final HEAD, intended base
repository/branch, and reachable integration commit must precede storage
inspection. A fresh matching HEAD and branch, remote recoverability, no local
data, terminal tasks, and the existing lifecycle fences still govern deletion.
Open or unknown delivery for a known commit retains a bounded remote-only retry.
Missing candidate identity parks until a relevant write or startup recovery.
Explicit close-readiness and pending lifecycle recovery retain their checks.

A provider may declare `workspaceProvider.recoveryPullRequestVersion: 1`. Core
can then include `recoveryPullRequest: { number, headSha }` in `inspect` and
`remove`. This is a narrow recovery hint, not permission to delete. The provider
must use its trusted source repository, validate that the specific PR recovery
reference still identifies `headSha`, and independently check the actual workspace
and all owned data. Arbitrary remote URLs and reference names are not accepted.
Absent capability means Core does not send the extra field. Before dispatch,
Core persists the negotiated removal payload and its operation ID. Retries replay
both unchanged, even if capabilities change, while still enforcing company,
provider enablement, binding and generation checks. A downgraded provider can
reject an unsupported payload; Core does not silently change its identity.
Legacy intents without a recovery hint retain their deterministic ID. A hinted
intent without a recorded ID is ambiguous and fails closed. None of these
receipts replaces the provider's checks.

A reservation is a workspace whose `prepare` never returned a binding. When its
source task is done or cancelled, no task points at it, and no run for the task
is queued or running, Core archives it and sends `remove` with `binding: null`
and `expectedHeadSha: null` instead of reconciling it with an agent-free
`prepare`. The provider must resolve its own record for that execution
workspace, discard anything the unfinished preparation created, and return
`{ kind: "removed" }`, including when nothing was created. The removal is
persisted and replayed with the same operation ID like any other removal. A
provider that refuses it fails the removal, which backs off like any other
cleanup failure. A reservation that a task still points at, or whose task is
open, keeps the `prepare` reconciliation.

When terminal cleanup inspection or removal fails, Core records
`metadata.terminalCleanupRetry` on the workspace with the failure count, the
next attempt time, and the failure `kind`, `reason`, and Core's message. Retries
back off from 5 minutes, doubling up to 4 hours. A successful inspection or
removal clears the record, and a reopen, which raises the lifecycle generation,
discards it. Other wakes, including provider upgrades, wait for the next attempt
time. Core keeps the record through workspace metadata updates.

When a successful terminal cleanup inspection keeps the workspace, Core records
`metadata.terminalInspectionHold` and does not send `inspect` again while the
hold applies. A workspace kept for local data (dirty or untracked files, or
local-only data) is held until something changes it. A clean workspace that is
neither merged nor recoverable is checked again after 1 hour, then on an
interval that doubles up to 24 hours, because the remote can change without
touching the workspace. Any of these ends a hold early: a change notice that
names the workspace or a task in its tree, a new lifecycle generation, a write
to the workspace row (for example a new binding or status), a task in its tree
finishing again, or new delivery evidence. A new inspected HEAD restarts the
interval. Only a kept workspace is held. An inspection that finds the workspace
removable proceeds to removal as before and clears any hold.

The optional `prepared.destinationRef` records the resolved delivery branch as
`refs/heads/<branch>`, up to 266 characters including the prefix. Providers should
return null when preparation cannot establish an unambiguous branch destination
or its canonical ref exceeds this receipt limit; an optional receipt must not
fail an otherwise successful preparation. Core stores this alongside the source
snapshot; callers cannot overwrite it through workspace metadata updates. Older
providers omit it. Core only falls back to their captured explicit source refs,
not a mutable project configuration or a newly chosen default branch. A source
SHA or tag may support direct ancestry, but does not imply a PR base branch.
Provider upgrades, activation, company re-enablement, and finalization settlement
wake cleanup transactionally. No table, independent timer, or background scan of
all remote PR refs is required.

<a name="source-doc-plugins-plugin-runner-execution--asynchronous-workspace-preparation"></a>

##### Asynchronous workspace preparation

A provider can implement `onWorkspacePrepare` alongside `onWorkspaceOperation`.
Core calls the optional method with `phase: "submit"` and a short submission
deadline. A provider that cannot prepare asynchronously returns
`{ kind: "unsupported" }` before starting work, so Core can use the original
operation. Otherwise the provider returns the completed result or a
`{ kind: "pending", deadline }` receipt. The provider sets and enforces that
operation deadline. Core holds the workspace lifecycle lock during preparation
and rejects offers beyond the previous synchronous RPC budget before polling.
It honors accepted deadlines as supplied. Replayed submission must not duplicate
an active prepare.

Core sends `phase: "poll"` with the same operation identity and the deadline
from the receipt. The provider returns the same receipt while work is pending
and the usual scoped `prepared` result after success. Core rejects late results
and stops polling when the deadline expires. Each submission and poll has a
short transport bound independent of the operation deadline. A provider can
keep reporting pending while it restores recovery snapshots, under the same
deadline.

Each invocation has its own scoped host access. Complete scoped host calls
inside the submit or poll that owns them. Detached work can use a remote
operation already authorized by that invocation. It cannot reuse the
invocation to call host services after the reply.

<a name="source-doc-plugins-plugin-runner-execution--workspace-operation-failures"></a>

##### Workspace operation failures

Core separates a failed `workspaceOperation` call by what it knows about the
outcome:

| Failure | Run error | Core behavior |
| --- | --- | --- |
| The worker was not running, so no request was sent | `Workspace storage provider is not running; retry the same workspace` | A run that has not started provider work is retried as `plugin_worker_unavailable`. |
| The call timed out, or the worker exited with the call pending | A fixed timeout or stopped-provider message that says to retry the same workspace | The operation may have run, so the same workspace and operation identity must be retried. |
| The provider threw an error with a known reason | The fixed message Core keeps for that reason | Only transient reasons tell the user to retry. |
| The provider threw any other error | `Workspace storage provider reported a failure; retry the same workspace` | Unchanged setup failure. |

To report a reason, throw `PluginWorkspaceOperationError` from
`onWorkspaceOperation` or `onWorkspacePrepare`, or any error with an own `workspaceFailureReason`
property. The reason must come from `WORKSPACE_OPERATION_FAILURE_REASONS`:

| Reason | Retrying the same workspace can help |
| --- | --- |
| `unsupported_operation`, `configuration_unavailable`, `credential_unavailable`, `storage_grant_unavailable`, `binding_mismatch`, `runtime_connection_invalid` | No |
| `storage_pending`, `runtime_unavailable`, `remote_incomplete`, `context_changed`, `deadline_exceeded` | Yes |

```ts
import { PluginWorkspaceOperationError } from "@paperclipai/plugin-sdk";

throw new PluginWorkspaceOperationError("storage_grant_unavailable", "Project mount grants unavailable");
```

The SDK sends only the reason. Core never reads the provider's message, so a
message cannot reach the run, the API, or Core logs. The run keeps its
`setup_failed` error code and records `resultJson.workspaceProviderFailure` with
the failure `kind`, `reason`, and `retryable` flag. The
`heartbeat execution setup failed` log carries the same fields. A provider may
also record a `plugin.workspace.failure` span whose `plugin.failure_reason` is a
reason from this set or `unknown`.

<a name="source-doc-plugins-plugin-runner-execution--warm-task-retention"></a>

#### Warm task retention

A driver declares `warmTaskVersion: 1`, implements `onEnvironmentResumeLease`,
and returns `warmTaskVersion: 1` from `describe` only when its execution host
supports authorized run attachment. Newly hired agents targeting such a driver
are configured for warm execution. Existing agents keep their explicit policy;
plugin runs without an explicit policy prefer warm execution. This applies to
Claude and Codex. Any other harness needs the driver's own declaration: list it
in `warmAdapters`, using its `supportedAdapters` name, once the driver has proven
it keeps that harness warm. Without it, new runs of that harness, including an
automatic retry of a failed warm run, use one turn at a time. The saved
choice is not rewritten, and the agent form shows the lifecycle in effect. There
is no other provider-specific warm gate or additional setting. Existing runs retain their
admitted lifecycle policy during restart recovery. The existing
`runnerIdleTimeoutMs` controls bounded retention. Fresh warm admission requires
a Core-managed credential identity before lease acquisition. The saved warm
preference does not bypass account ownership checks. Drivers without warm
capability and setup probes remain ephemeral.

For a warm lease, `onEnvironmentAcquireLease` receives `runnerLifecyclePolicy`
with the idle window that Core records for the Runner. A provider with its own
idle shutdown can use it to stop only after that window. Core does not send
the field for other lifecycle modes.

Plugin task execution uses the public, run-scoped GitHub credential broker
when the provider advertises its versioned contract. Warm preparation updates
the command capability before admitting the new run. Restart recovery retains
the original run binding; new work must not reactivate an older capability.
Project authorization is still checked for each new run.

A Launcher task owns one Runner process, independently of Core heartbeat runs.
Successful warm run completion retains the task and its mounts. The reuse
policy is saved with the selected native runtime, independently of workspace
copy-back records. Recovery uses that policy when no workspace-sync record exists,
so it does not stop a Runner that foreground completion retains. Failed and
cancelled runs still stop instead of staying warm. The reuse
fingerprint includes the authorized project set; changing it retires the previous
task before checkpoint recovery. Adoption and each warm handoff require a current,
configuration-bound project-auth check against the exact retained mount scope. Core atomically
hands its retained provider identity to one new run lease, revalidates current
project authentication, prepares the new run's resources, and uses PRP
`run.attach`. Preparation includes the exact `priorIdentity` and stable
`accountIdentity`. The provider journals that transition idempotently before
allowing the new authority. The original ingress address remains unchanged.
Runner accepts `connection: { mode: "external" }` on warm attachment to preserve
the process owner's listener and TLS settings while rotating the run identity.

Core permits connection refresh for the saved successful run while its warm task
lease is retained, unexpired, and not retiring or stopped. PRP authentication
still applies. A superseded lease cannot acquire a connection. Retention does
not authorize preparation or submission of new work through the completed lease.

Idle retirement suspends and stops Runner, saves its exact checkpoint, writes
credentials through the durable lease handoff, then completes the provider task.
Core permits read-only suspension proof for the exact saved identity of a
successful warm run after its reuse lease is retained or superseded. This does
not authorize new work or file access through that lease.
Temporary credential homes are not needed after the originating run ends.
An explicit reset to a different normalized session can retire a warm owner
whose close failed only because it could not prove checkpoint suspension. Core
requires the exact lease-bound task's `executionStopped: true` receipt and a
successful `complete` handoff first. When the close left them unproven, the new
run requests them itself: one confirmed `stop` (not resent once confirmed),
the credential snapshot, then `complete`. A warm owner without a task needs its
Runner's own durable suspension instead. Unsettled Core tool results do not
block this reset: a governed-wait park leaves one by design, its run is already
terminal, its provider is stopped, and the new session never replays it. Core
then collects stopped instruction files before it releases the in-memory owner.
With that task receipt, any close error qualifies, including a controller
journal drain that outlived the close grace: the old journal lives in the
discarded session's own state root. The old checkpoint remains evidence; it is
not reused by the new session. A handoff that still fails, failed file
collection, another close error from an owner without a task, or continuation
of the same session still blocks replacement.
A controller restart is not required for this stopped-owner reset path.

Deleting an environment (with consent to destroy its reusable sandboxes) closes its
idle warm owners first. An idle owner whose close cannot settle is retired the same
way: one confirmed `stop`, the credential snapshot, `complete`, then instruction
collection. An owner whose sandbox lease already carries a `destroyed` termination
receipt has no process left to stop, so Core releases it without contacting the
sandbox. Only then are the environment's sandboxes destroyed, through the usual
workspace-export and restore-source guards. When an owner still cannot be retired,
the delete returns 409 and names each run and the close and stop errors. Idle-timeout,
restart and sleep sweeps do not force a stop. They log the exact close error for each
owner instead of a count.

When retiring the previous owner stays unproven anyway (any close failure,
on any of the paths a new run uses to retire it: instruction preparation,
configuration change, session reset, or a prior-owner fence on a resumed
sandbox), the new run has done no provider work. It fails with the typed
pre-provider error `native_predecessor_retirement_unproven` instead of a
provider failure. The owner stays registered for its own sandbox, so no run
on that sandbox launches over it. The heartbeat then:

- marks this run's reusable lease on that sandbox `replaceBeforeReuse`, so the
  next acquisition creates a fresh sandbox and hands the old one to the
  cleanup sweep. That replacement uses the same rule as a failed resume: a
  clean, committed workspace save and a verified harness backup. Without them
  the next acquisition resumes the sandbox as before;
- after the run ends, hands its prepared workspace on at the saved version
  only through the shared unchanged-files proof (no runner command, workspace
  operation such as a provisioning command, execution event or result).
  Without that proof the workspace stays dirty and is preserved as today, and
  the run rests with Retry;
- re-queues the run in the uncharged `interrupted_preparation` lane instead of
  a native reconciliation hold. A run that answered a task interaction keeps
  its own wake in that lane, so the retry still carries the answer.

A run on a different sandbox forgets the unretired owner instead of replaying
its rejected close. A previous run parked on a durable governed interaction
leaves its question's tool input unanswered by design. Once its Runner's
sandbox lease has ended elsewhere, that committed park settles the input for
retirement.

Core settles a dispatched task with `stop`, `status`, and `complete`, then
calls `onEnvironmentReleaseLease` to release the allocation. If the release
hook fails after settlement, Core retries cleanup using the recorded settlement
proof. The hook can use that proof to avoid repeating task operations. A
retained lease stays available for handoff and Core calls the release hook
when it releases the lease.

When `onEnvironmentResumeLease` returns no provider lease, Core sends `status`
first. It sends `stop` only when that `status` lacks `executionStopped: true`
or required `preparationStopped: true` proof. An old warm-start preparation
marker does not force a repeated stop when both proofs are present.

Termination receipts cover all run leases that owned the retired physical task.
A stopped task gets a new provider task ID for checkpoint resumption. Inspection
precedes in-memory session selection so a replacement cannot inherit the stopped
session. Core saves the fresh provider expiry and forwards and enforces any
caller-imposed deadline. A missing
or unreachable computer never authorizes a replacement. Controller recovery can
adopt a verified surviving idle process through its authenticated PRP connection;
ambiguous transitions remain fenced by the existing durable recovery checks.

Changes to account, credential generation, workspace, runtime or process policy
retire the old owner before recovery. A new authority epoch archives the stopped
checkpoint under its stable archive key and preserves provider session files.
Live per-turn and warm status monitoring rely on PRP after startup and do not
poll Launcher while a task is running or idle; Core checks `status` only on PRP
reconnect, close quiescence, or stop settlement. ACPX uses this task-provider
contract; other execution transports retain their provider-specific lifecycle
policies.

<a name="source-doc-plugins-plugin-runner-execution--operation-time-github-credentials"></a>

##### Operation-time GitHub credentials

A task provider can advertise `githubCredentialBrokerVersion: 1` in its
`describe` result. Core then supplies an optional `githubBroker: { url, token }`
in each `prepare` operation. This is a runtime capability, not a GitHub token.
No controller path, executable, script, or command implementation is part of
this contract. Plugin authors own how their command environment uses it.

At the start of each authenticated operation, send `POST` with body `{}` to
`<url without trailing /api>/runtime-tools/github/credentials`, with
`Authorization: Bearer <token>`. The response is either
`{ status: "available", env: { ... } }` or
`{ status: "unavailable", reason: "..." }`. Core rechecks the live run, accepted
instruction identity, grants, and trust policy on each request. Use the returned
environment only in the command and its descendants. Never retain raw GitHub
credentials in plugin state, launch descriptors, logs, or files.

A warm task must replace its broker capability before admitting the next run's
commands. An absent broker clears the old capability and allows anonymous/local
operations only. Isolate ambient host credentials and Git/GitHub configuration;
an unavailable broker must never select a host account. Capture once per
operation so steering does not split a command's Git descendants across people.
The runtime capability may be staged privately for command-time access; it must
not enter the returned launch descriptor or entity records. Core's managed
launchers are an optional reference implementation. Compatible native helpers,
credential helpers, or command proxies can implement the same semantics.

Deploy the updated Core and plugin together. A configured
GitHub connection on an older task provider returns an explicit upgrade error.
Unconfigured providers continue ordinary work without authenticated GitHub access.

Managed GitHub command providers must retain the qualified provider executable
and arguments. Supply helper discovery through the task environment instead of
wrapping that executable. Claude ACPX preserves explicit `BASH_ENV`, `ZDOTDIR`,
`GH_CONFIG_DIR`, and `PAPERCLIP_GITHUB_LAUNCHER_DIR` selectors across the sidecar
boundary. It does not forward GitHub tokens or broker capabilities to the provider.
The helper reads the current task capability at invocation, including after warm
reuse. These selectors must come from the trusted environment owner.
Reference helpers mark only their child operation and reject re-entry before resolving
another executable or capturing credentials. A PATH shim that calls a helper's
absolute path fails with `launcher_recursion_rejected` (exit 126), preventing
recursive process growth. Offline Git fixtures must resolve the native binary
outside managed helper paths and exclude runtime shell startup hooks.


The pure launch factory exports `RUNNER_GITHUB_LAUNCHER_VERSION = 1` for this
contract. A provider must check it as well as the host broker schema and its
Launcher capability before advertising managed GitHub commands. The installed
Runner must match the factory's source revision.

The helper projection is marked by the controller-owned
`PAPERCLIP_GITHUB_LAUNCHER_DIR`. Task overrides cannot supply that marker or the
shell selectors. Run preparation strips stored bindings before secret resolution,
and configured task-environment projections reject the shell selectors too.

---

<a name="source-doc-plugins-plugin-spec"></a>

## Paperclip Plugin System Specification

来源 `doc/plugins/PLUGIN_SPEC.md`

<a name="source-doc-plugins-plugin-spec--paperclip-plugin-system-specification"></a>

### Paperclip Plugin System Specification

Status: proposed complete spec for the post-V1 plugin system

This document is the complete specification for Paperclip's plugin and extension architecture.
It should be read alongside the comparative analysis in [doc/plugins/ideas-from-opencode.md](REFERENCE-2.md#source-doc-plugins-ideas-from-opencode).

This is not part of the V1 implementation contract.
It is the full target architecture for the plugin system that should follow V1.

<a name="source-doc-plugins-plugin-spec--current-implementation-caveats"></a>

#### Current implementation caveats

The code in this repo now includes an early plugin runtime and admin UI, but it does not yet deliver the full deployment model described in this spec.

Today, the practical deployment model is:

- single-tenant
- self-hosted
- single-node or otherwise filesystem-persistent

Current limitations to keep in mind:

- Plugin UI bundles currently run as same-origin JavaScript inside the main Paperclip app. Treat plugin UI as trusted code, not a sandboxed frontend capability boundary.
- Manifest capabilities currently gate worker-side host RPC calls. They do not prevent plugin UI code from calling ordinary Paperclip HTTP APIs directly.
- Runtime installs assume a writable local filesystem for the plugin package directory and plugin data directory.
- Runtime npm installs assume `npm` is available in the running environment and that the host can reach the configured package registry.
- Published npm packages are the intended install artifact for deployed plugins.
- The repo example plugins under `packages/plugins/examples/` are development conveniences. They work from a source checkout and should not be assumed to exist in a generic published build unless they are explicitly shipped with that build.
- Dynamic plugin install is not yet cloud-ready for horizontally scaled or ephemeral deployments. There is no shared artifact store, install coordination, or cross-node distribution layer yet.
- The current runtime ships a small host-provided plugin UI component kit through `@paperclipai/plugin-sdk/ui`, but does not support plugin asset uploads/reads yet. Treat plugin asset APIs as future-scope ideas, not current implementation promises.
- Scoped plugin API routes are JSON-only and must be declared in `apiRoutes`.
  They mount under `/api/plugins/:pluginId/api/*`; plugins cannot shadow core
  API routes.

In practice, that means the current implementation is a good fit for local development and self-hosted persistent deployments, but not yet for multi-instance cloud plugin distribution.

<a name="source-doc-plugins-plugin-spec--managed-image-packages"></a>

##### Managed image packages

Managed Cloud provisions only plugins selected from the current release image
catalog. A Cloud tenant token or managed configuration keeps this image-only
policy active. Without an explicit selected package list, Cloud selects no
packages and cannot fall back to local installs. An explicit operator-managed
list also keeps this policy active outside Cloud. The database registration's
plugin key, package name, version and
approved manifest identify that package. Its legacy `packagePath` remains for
local/self-hosted compatibility; Cloud never uses that path to locate code.
Workers, plugin migrations and UI files resolve through the same current-image
package resolver. Cloud does not install npm dependencies, build packages, use
the development UI proxy, or fall back to a server home directory.

Prebuilt workers use the current release's baked CLI `tsx` loader for the SDK's
workspace TypeScript dependencies. The loader is located from the owning server
package in both regular and bundled server layouts. Missing loaders and loader
links outside the release's CLI or root `node_modules` fail activation. This
loads image-supplied code without installing dependencies or building packages.

Equivalent packages at different image roots reuse the existing registration,
configuration, approval status and company scopes without rewriting its stored
path. Concurrent first registration of the same package retains one plugin ID.
Conflicting package identities fail explicitly. Normal maintenance boot retains
the existing bundled manifest/version reconciliation and approval gates.

`createBundledPluginPackageResolver(...).inspect(registration, verifiedManifest)`
is a read-only qualification hook. Resolve the current image path, load its
manifest with the validated plugin loader, and inspect the registration before
normal boot reconciliation. Missing manifest evidence and incompatible packages
produce explicit blockers. Distribution packages retain their catalog digest
verification; built-in packages trust the immutable release image and must bump
their version when their code changes. Qualification supports identical package
sets only. This package-resolution boundary does not coordinate workers,
background jobs, or deployment overlap between servers.

<a name="source-doc-plugins-plugin-spec--1-scope"></a>

#### 1. Scope

This spec covers:

- plugin packaging and installation
- runtime model
- trust model
- capability system
- UI extension surfaces
- plugin settings UI
- agent tool contributions
- event, job, and webhook surfaces
- plugin-to-plugin communication
- local tooling approach for workspace plugins
- Postgres persistence for extensions
- uninstall and data lifecycle
- plugin observability
- plugin development and testing
- operator workflows
- hot plugin lifecycle (no server restart)
- SDK versioning and compatibility rules

This spec does not cover:

- a public marketplace
- cloud/SaaS multi-tenancy
- arbitrary third-party schema migrations in the first plugin version
- iframe-sandboxed plugin UI in the first plugin version (plugins render as ES modules in host extension slots)

<a name="source-doc-plugins-plugin-spec--2-core-assumptions"></a>

#### 2. Core Assumptions

Paperclip plugin design is based on the following assumptions:

1. Paperclip is single-tenant and self-hosted.
2. Plugin installation is global to the instance.
3. "Companies" remain core Paperclip business objects, but they are not plugin trust boundaries.
4. Board governance, approval gates, budget hard-stops, and core task invariants remain owned by Paperclip core.
5. Projects already have a real workspace model via `project_workspaces`, and local/runtime plugins should build on that instead of inventing a separate workspace abstraction.

<a name="source-doc-plugins-plugin-spec--3-goals"></a>

#### 3. Goals

The plugin system must:

1. Let operators install global instance-wide plugins.
2. Let plugins add major capabilities without editing Paperclip core.
3. Keep core governance and auditing intact.
4. Support both local/runtime plugins and external SaaS connectors.
5. Support future plugin categories such as:
   - new agent adapters
   - revenue tracking
   - knowledge base
   - issue tracker sync
   - metrics/dashboards
   - file/project tooling
6. Use simple, explicit, typed contracts.
7. Keep failures isolated so one plugin does not crash the entire instance.

<a name="source-doc-plugins-plugin-spec--4-non-goals"></a>

#### 4. Non-Goals

The first plugin system must not:

1. Allow arbitrary plugins to override core routes or core invariants.
2. Allow arbitrary plugins to mutate approval, auth, issue checkout, or budget enforcement logic.
3. Allow arbitrary third-party plugins to run free-form DB migrations.
4. Depend on project-local plugin folders such as `.paperclip/plugins`.
5. Depend on automatic install-and-execute behavior at server startup from arbitrary config files.

<a name="source-doc-plugins-plugin-spec--5-terminology"></a>

#### 5. Terminology

<a name="source-doc-plugins-plugin-spec--51-instance"></a>

##### 5.1 Instance

The single Paperclip deployment an operator installs and controls.

<a name="source-doc-plugins-plugin-spec--52-company"></a>

##### 5.2 Company

A first-class Paperclip business object inside the instance.

<a name="source-doc-plugins-plugin-spec--53-project-workspace"></a>

##### 5.3 Project Workspace

A workspace attached to a project through `project_workspaces`.
Plugins resolve workspace paths from this model to locate local directories for file, terminal, git, and process operations.

<a name="source-doc-plugins-plugin-spec--54-platform-module"></a>

##### 5.4 Platform Module

A trusted in-process extension loaded directly by Paperclip core.

Examples:

- agent adapters
- storage providers
- secret providers
- run-log backends

<a name="source-doc-plugins-plugin-spec--55-plugin"></a>

##### 5.5 Plugin

An installable instance-wide extension package loaded through the Paperclip plugin runtime.

Examples:

- Linear sync
- GitHub Issues sync
- Grafana widgets
- Stripe revenue sync
- file browser
- terminal
- git workflow

<a name="source-doc-plugins-plugin-spec--56-plugin-worker"></a>

##### 5.6 Plugin Worker

The runtime process used for a plugin.
In this spec, third-party plugins run out-of-process by default.

<a name="source-doc-plugins-plugin-spec--57-capability"></a>

##### 5.7 Capability

A named permission the host grants to a plugin.
Plugins may only call host APIs that are covered by granted capabilities.

<a name="source-doc-plugins-plugin-spec--6-extension-classes"></a>

#### 6. Extension Classes

Paperclip has two extension classes.

<a name="source-doc-plugins-plugin-spec--61-platform-modules"></a>

#### 6.1 Platform Modules

Platform modules are:

- trusted
- in-process
- host-integrated
- low-level

They use explicit registries, not the general plugin worker protocol.

Platform module surfaces:

- `registerAgentAdapter()`
- `registerStorageProvider()`
- `registerSecretProvider()`
- `registerRunLogStore()`

Platform modules are the right place for:

- new agent adapter packages
- new storage backends
- new secret backends
- other host-internal systems that need direct process or DB integration

<a name="source-doc-plugins-plugin-spec--62-plugins"></a>

#### 6.2 Plugins

Plugins are:

- globally installed per instance
- loaded through the plugin runtime
- additive
- capability-gated
- isolated from core via a stable SDK and host protocol

Plugin categories:

- `connector`
- `workspace`
- `automation`
- `ui`

A plugin may declare more than one category.

<a name="source-doc-plugins-plugin-spec--7-project-workspaces"></a>

#### 7. Project Workspaces

Paperclip already has a concrete workspace model:

- projects expose `workspaces`
- projects expose `primaryWorkspace`
- the database contains `project_workspaces`
- project routes already manage workspaces

Plugins that need local tooling (file browsing, git, terminals, process tracking) can resolve workspace paths through the project workspace APIs and then operate on the filesystem, spawn processes, and run git commands directly. The host does not wrap these operations — plugins own their own implementations.

<a name="source-doc-plugins-plugin-spec--8-installation-model"></a>

#### 8. Installation Model

Plugin installation is global and operator-driven.

There is no per-company install table and no per-company enable/disable switch.

If a plugin needs business-object-specific mappings, those are stored as plugin configuration or plugin state.

Examples:

- one global Linear plugin install
- mappings from company A to Linear team X and company B to Linear team Y
- one global git plugin install
- per-project workspace state stored under `project_workspace`

<a name="source-doc-plugins-plugin-spec--81-on-disk-layout"></a>

#### 8.1 On-Disk Layout

Plugins live under the Paperclip instance directory.

Suggested layout:

- `~/.paperclip/instances/default/plugins/package.json`
- `~/.paperclip/instances/default/plugins/node_modules/`
- `~/.paperclip/instances/default/plugins/.cache/`
- `~/.paperclip/instances/default/data/plugins/<plugin-id>/`

The package install directory and the plugin data directory are separate.

This on-disk model is the reason the current implementation expects a persistent writable host filesystem. Cloud-safe artifact replication is future work.

<a name="source-doc-plugins-plugin-spec--82-operator-commands"></a>

#### 8.2 Operator Commands

Paperclip should add CLI commands:

- `pnpm paperclipai plugin list`
- `npx paperclipai plugin install <package[@version]>`
- `npx paperclipai plugin uninstall <plugin-id>`
- `npx paperclipai plugin upgrade <plugin-id> [version]`
- `npx paperclipai plugin doctor <plugin-id>`

These commands are instance-level operations.

<a name="source-doc-plugins-plugin-spec--83-install-process"></a>

#### 8.3 Install Process

The install process is:

1. Resolve npm package and version.
2. Install into the instance plugin directory.
3. Read and validate plugin manifest.
4. Reject incompatible plugin API versions.
5. Display requested capabilities to the operator.
6. Persist install record in Postgres.
7. Start plugin worker and run health/validation.
8. Mark plugin `ready` or `error`.

For the current implementation, this install flow should be read as a single-host workflow. A successful install writes packages to the local host, and other app nodes will not automatically receive that plugin unless a future shared distribution mechanism is added.

<a name="source-doc-plugins-plugin-spec--9-load-order-and-precedence"></a>

#### 9. Load Order And Precedence

Load order must be deterministic.

1. core platform modules
2. built-in first-party plugins
3. installed plugins sorted by:
   - explicit operator-configured order if present
   - otherwise manifest `id`

Rules:

- plugin contributions are additive by default
- plugins may not override core routes or core actions by name collision
- UI slot IDs are automatically namespaced by plugin ID (e.g. `@paperclip/plugin-linear:sync-health-widget`), so cross-plugin collisions are structurally impossible
- if a single plugin declares duplicate slot IDs within its own manifest, the host must reject at install time

<a name="source-doc-plugins-plugin-spec--10-package-contract"></a>

#### 10. Package Contract

Each plugin package must export a manifest, a worker entrypoint, and optionally a UI bundle.

Suggested package layout:

- `dist/manifest.js`
- `dist/worker.js`
- `dist/ui/` (optional, contains the plugin's frontend bundle)

Suggested `package.json` keys:

```json
{
  "name": "@paperclip/plugin-linear",
  "version": "0.1.0",
  "paperclipPlugin": {
    "manifest": "./dist/manifest.js",
    "worker": "./dist/worker.js",
    "ui": "./dist/ui/"
  }
}
```

<a name="source-doc-plugins-plugin-spec--101-manifest-shape"></a>

#### 10.1 Manifest Shape

Normative manifest shape:

```ts
export interface PaperclipPluginManifestV1 {
  id: string;
  apiVersion: 1;
  version: string;
  displayName: string;
  description: string;
  author: string;
  categories: Array<"connector" | "workspace" | "automation" | "ui">;
  minimumHostVersion?: string;
  /** @deprecated Use `minimumHostVersion` instead. Retained for backwards compatibility. */
  minimumPaperclipVersion?: string;
  capabilities: string[];
  entrypoints: {
    worker: string;
    ui?: string;
  };
  instanceConfigSchema?: JsonSchema;
  jobs?: PluginJobDeclaration[];
  webhooks?: PluginWebhookDeclaration[];
  tools?: Array<{
    name: string;
    displayName: string;
    description: string;
    parametersSchema: JsonSchema;
  }>;
  database?: PluginDatabaseDeclaration;
  apiRoutes?: PluginApiRouteDeclaration[];
  environmentDrivers?: PluginEnvironmentDriverDeclaration[];
  agents?: PluginManagedAgentDeclaration[];
  projects?: PluginManagedProjectDeclaration[];
  routines?: PluginManagedRoutineDeclaration[];
  skills?: PluginManagedSkillDeclaration[];
  localFolders?: PluginLocalFolderDeclaration[];
  /** Legacy top-level launcher declarations. Prefer `ui.launchers` for new manifests. */
  launchers?: PluginLauncherDeclaration[];
  ui?: {
    launchers?: PluginLauncherDeclaration[];
    slots: Array<{
      type: "page"
        | "detailTab"
        | "taskDetailView"
        | "dashboardWidget"
        | "sidebar"
        | "routeSidebar"
        | "sidebarPanel"
        | "projectSidebarItem"
        | "globalToolbarButton"
        | "appShellOverlay"
        | "toolbarButton"
        | "contextMenuItem"
        | "commentAnnotation"
        | "commentContextMenuItem"
        | "settingsPage"
        | "companySettingsPage";
      id: string;
      displayName: string;
      /** Which export name in the UI bundle provides this component */
      exportName: string;
      /** For detailTab: which entity types this tab appears on */
      entityTypes?: Array<"project" | "issue" | "agent" | "goal" | "run">;
      /** Optional agent detail tab offered beside a task for manual selection.
       * Declared board GET route scoped to agent :entityId controls readiness for automatic opening.
       */
      /** Agent-only detail tab: require this plugin environment driver key. */
      agentEnvironmentDriver?: string;
      taskSidePanel?: {
        availabilityPath: string;
        closePath?: string;
        /** Match runtime.activity.recorded for automatic opening; manual views need no mapping. */
        activation?: { namespace: string; activityKey: string };
      };
      /** For page and companySettingsPage: single route segment */
      routePath?: string;
    }>;
  };
}
```

Agent detail tabs can declare `agentEnvironmentDriver` to restrict settings navigation,
direct plugin views, and manual task side panels to agents that use that driver.
The host matches the effective agent environment's plugin key and driver key.
An agent with no explicit environment inherits the instance default. Missing or
unavailable configuration hides the restricted view. A transient connection
failure preserves the last known configuration. Eligibility does not depend
on runtime readiness, agent lifecycle state, or automatic panel activation.

A task side panel can declare an optional `closePath` with the same path rules as
`availabilityPath`. The host sends a POST to it when the person closes the panel
tab, also when the tab is in the background. The host does not send it on a tab
switch, when the person leaves the task, or when the host removes a panel that is
no longer available. The manifest must declare the path as a board POST route
scoped to agent `:entityId`.

Rules:

- `id` must be globally unique
- `id` should normally equal the npm package name
- `apiVersion` must match the host-supported plugin API version
- `minimumHostVersion` is preferred, with `minimumPaperclipVersion` retained for
  backwards compatibility
- `capabilities` must be static and install-time visible
- config schema must be JSON Schema compatible
- `entrypoints.ui` points to the directory containing the built UI bundle
- `ui.slots` declares which extension slots the plugin fills, so the host knows what to mount without loading the bundle eagerly; each slot references an `exportName` from the UI bundle
- declare managed declarations with the matching `*.managed` capability:
  - `agents` → `agents.managed`
  - `projects` → `projects.managed`
  - `routines` → `routines.managed`
  - `skills` → `skills.managed`
- an `environmentDrivers` entry with `kind: "sandbox_provider"` declares sandbox
  capabilities through `sandboxCapabilities`. See the
  [sandbox provider capability contract](#source-doc-plugins-sandbox-provider-capabilities) for
  the supported keys, the worker-method prerequisites, and the narrowing and
  failure rules.

<a name="source-doc-plugins-plugin-spec--11-agent-tools"></a>

#### 11. Agent Tools

Plugins may contribute tools that Paperclip agents can use during runs.

<a name="source-doc-plugins-plugin-spec--111-tool-declaration"></a>

##### 11.1 Tool Declaration

Plugins declare tools in their manifest:

```ts
tools?: Array<{
  name: string;
  displayName: string;
  description: string;
  parametersSchema: JsonSchema;
}>;
```

Tool names are automatically namespaced by plugin ID at runtime (e.g. `linear:search-issues`), so plugins cannot shadow core tools or each other's tools.

<a name="source-doc-plugins-plugin-spec--112-tool-execution"></a>

##### 11.2 Tool Execution

When an agent invokes a plugin tool during a run, the host routes the call to the plugin worker via a `executeTool` RPC method:

- `executeTool(input)` — receives tool name, parsed parameters, and run context (agent ID, run ID, company ID, project ID)

The worker executes the tool logic and returns a typed result. The host enforces capability gates — a plugin must declare `agent.tools.register` to contribute tools, and individual tools may require additional capabilities (e.g. `http.outbound` for tools that call external APIs).

<a name="source-doc-plugins-plugin-spec--113-tool-availability"></a>

##### 11.3 Tool Availability

By default, plugin tools are available to all agents. The operator may restrict tool availability per agent or per project through plugin configuration.

Plugin tools appear in the agent's tool list alongside core tools but are visually distinguished in the UI as plugin-contributed.

<a name="source-doc-plugins-plugin-spec--114-constraints"></a>

##### 11.4 Constraints

- Plugin tools must not override or shadow core tools by name.
- Plugin tools must be idempotent where possible.
- Tool execution is subject to the same timeout and resource limits as other plugin worker calls.
- Tool results are included in run logs.

<a name="source-doc-plugins-plugin-spec--11a-connectors"></a>

#### 11A. Connectors

A plugin with the `connectors.provide` capability can add connector types to
the Connectors catalog. It declares them as `apps` in its manifest. Each entry
uses the built-in app-definition schema
(`packages/shared/src/app-definitions/*.json`, validated by
`appDefinitionSchema`), so a built-in connector can be copied into a plugin
unchanged.

```ts
apps?: AppDefinition[];
```

- The host namespaces each slug by plugin key (`pluginAppSlug(pluginKey, slug)`),
  so a plugin app never shadows a built-in app or another plugin's app.
- A method can use the `mcp_remote` or `local_stdio` transport. The host then
  does setup, OAuth, discovery, grants, policies, approvals and audit exactly as
  for a built-in connector. Transports that need provider code in the host
  (REST adapters, chat channels, AI runtimes) are rejected.
- A method can use `transport: "plugin"`: the plugin worker serves its tools.
  It declares `tools` (`{ kind: "static", list }` with a `risk` per tool, or
  `{ kind: "dynamic" }` served by `ctx.connectors.listTools`) and optionally a
  `settingsSchema` for per-connection settings. Tool names use `[a-z0-9_]`.
  The method, or a single static tool, can declare `timeoutMs` (an integer
  from 1000 to 60000) for how long the gateway waits for a tool call; a
  tool's value overrides its method's. Without one the gateway waits 30000 ms
  for plugin-served tools. A caller's explicit timeout still wins, capped at
  the same 60 s ceiling. An "ask first" call that a person has approved runs
  with the gateway's fixed 60 s approved-execution budget instead of the
  declared value. The gateway enforces the deadline and gives the worker call
  1 s more, so callers always see the gateway's `tool_timeout`. Worker calls
  cannot be cancelled, so a timed-out call may still finish in the worker;
  write tools should be idempotent on their arguments so a retry is safe.
  Authentication is `none` or `api_key`. The gateway keeps every decision
  (grant, policy, approval, rate limit, audit) and calls the worker's
  `executeTool` with `runContext.connection` (`id`, `appSlug`, `methodKey`,
  `grantId`, `settings`, and the call's `credential`). The worker never reads
  the vault and never sees another connection's credential. A stopped worker
  is a retryable `plugin_connector_unavailable` error.
- Legacy top-level `tools` become one implicit connector (slug `default`, named
  after the plugin, no authentication). Its tools keep their names and
  handlers. A one-time migration recorded each plugin installed at upgrade
  time; the host gives each such plugin, per company, one connection installed
  for the whole company, so existing agents keep exactly their tools.
- A definition can declare `reviewedTools` (read, write and destructive tool
  names, and the risk for unlisted tools). The host classifies the connector's
  tools from it wherever the definition is installed.
- The manifest validator rejects apps without `connectors.provide`, duplicate
  slugs, and host-derived fields (`plugin`, `aiConnectionRouter`,
  `experimentalFeatureKey`, `availability`).

Activation rules:

1. Installing or enabling the plugin grants no tools. It only adds its connector
   types to the catalog.
2. Connecting an account grants no tools.
3. An agent gets a connector's tools only from a connection installed for that
   agent, or for the whole company. Discovery and invocation both enforce this.
4. While the plugin is not `ready`, or after an upgrade removes the app, its
   connector types and connections are hidden from the Connectors APIs and reach
   no agent. Settings, credentials, installs and grants are kept and come back
   unchanged when the plugin is ready again. Uninstalling archives the
   connections, revokes their grants and deletes their owned credentials.

<a name="source-doc-plugins-plugin-spec--12-runtime-model"></a>

#### 12. Runtime Model

<a name="source-doc-plugins-plugin-spec--121-process-model"></a>

#### 12.1 Process Model

Third-party plugins run out-of-process by default.

Default runtime:

- Paperclip server starts one worker process per installed plugin
- the worker process is a Node process
- host and worker communicate over JSON-RPC on stdio

This design provides:

- failure isolation
- clearer logging boundaries
- easier resource limits
- a cleaner trust boundary than arbitrary in-process execution

<a name="source-doc-plugins-plugin-spec--122-host-responsibilities"></a>

#### 12.2 Host Responsibilities

The host is responsible for:

- package install
- manifest validation
- capability enforcement
- process supervision
- job scheduling
- webhook routing
- activity log writes
- secret resolution
- UI route registration

An activation whose worker `initialize` call times out is transient. The host
removes the failed worker, keeps the plugin `ready`, and retries the activation
after 5, 15, 45 and 120 seconds on the shared work scheduler. While it retries,
the plugin's `lastError` starts with `Activation timed out` and names the next
retry; a successful retry clears it. Status writes are conditional on the
expected current status, so a disable or uninstall during a retry wins. Server
shutdown cancels pending retries and waits for running ones. Runs that need the plugin see a
worker that is not running, which setup retries within its bounded budget. After
the last retry, the plugin becomes `error` with that same prefix. A run that
needs the plugin then re-activates it on demand, at most once a minute. A run that resumes its exact sandbox lease after a
restart waits up to 60 seconds for a re-activating sandbox provider's worker
before it reports the worker unavailable. Any
other activation failure, such as a bad manifest, a worker that exits during
`initialize`, or a version mismatch, makes the plugin `error` at once. The next
server boot retries it once.

<a name="source-doc-plugins-plugin-spec--123-worker-responsibilities"></a>

#### 12.3 Worker Responsibilities

The plugin worker is responsible for:

- validating its own config
- handling domain events
- handling scheduled jobs
- handling webhooks
- serving data and handling actions for the plugin's own UI via `getData` and `performAction`
- invoking host services through the SDK
- reporting health information

<a name="source-doc-plugins-plugin-spec--1231-invocation-scope-and-work-that-outlives-a-handler"></a>

##### 12.3.1 Invocation Scope And Work That Outlives A Handler

A host→worker request or notification may carry an invocation. While its
handler runs, the SDK stamps that invocation's id on every worker→host call,
and the host resolves the call's company from the invocation.

Node propagates the ambient context into a timer callback, so a `setTimeout`
or `setInterval` armed inside a handler still sees the invocation after the
handler has returned. The SDK drops the stamp at that point: a call made from
work that outlives its handler goes out **unstamped**, because the host cannot
resolve an invocation it has already finished and refuses the call rather than
reading the company the call itself names.

An unstamped call is a proactive call. It still requires its own capability and
still passes the host's governed-access gate, and it resolves only against the
companies the plugin is authorized to act on proactively — so a plugin that
needs company-scoped work from a timer must be authorized for that company.

<a name="source-doc-plugins-plugin-spec--124-failure-policy"></a>

#### 12.4 Failure Policy

If a worker fails:

- mark plugin status `error`
- surface error in plugin health UI
- keep the rest of the instance running
- retry start with bounded backoff
- do not drop other plugins or core services
- a bundled plugin (shipped with the release image) that is still `error` at the next server boot is moved back to `ready` once per boot, so the startup loader gets a fresh activation attempt; an operator-`disabled` plugin is never touched

<a name="source-doc-plugins-plugin-spec--125-graceful-shutdown-policy"></a>

#### 12.5 Graceful Shutdown Policy

When the host needs to stop a plugin worker (for upgrade, uninstall, or instance shutdown):

1. The host sends `shutdown()` to the worker.
2. The worker has 10 seconds to finish in-flight work and exit cleanly.
3. If the worker does not exit within the deadline, the host sends SIGTERM.
4. If the worker does not exit within 5 seconds after SIGTERM, the host sends SIGKILL.
5. Any in-flight job runs are marked `cancelled` with a note indicating forced shutdown.
6. Any in-flight `getData` or `performAction` calls return an error to the bridge.

The shutdown deadline should be configurable per-plugin in plugin config for plugins that need longer drain periods.

<a name="source-doc-plugins-plugin-spec--13-host-worker-protocol"></a>

#### 13. Host-Worker Protocol

The host must support the following worker RPC methods.

Required methods:

- `initialize(input)`
- `health()`
- `shutdown()`

Optional methods:

- `validateConfig(input)`
- `configChanged(input)`
- `onEvent(input)`
- `runJob(input)`
- `handleWebhook(input)`
- `getData(input)`
- `performAction(input)`
- `executeTool(input)`

<a name="source-doc-plugins-plugin-spec--131-initialize"></a>

##### 13.1 `initialize`

Called once on worker startup.

Input includes:

- plugin manifest
- resolved plugin config
- instance info
- host API version

<a name="source-doc-plugins-plugin-spec--132-health"></a>

##### 13.2 `health`

Returns:

- status
- current error if any
- optional plugin-reported diagnostics

<a name="source-doc-plugins-plugin-spec--133-validateconfig"></a>

##### 13.3 `validateConfig`

Runs after config changes and startup.

Returns:

- `ok`
- warnings
- errors

<a name="source-doc-plugins-plugin-spec--134-configchanged"></a>

##### 13.4 `configChanged`

Called when the operator updates a plugin config for a specific company at runtime.

Input includes:

- new resolved config
- `companyId` for the company-scoped config row

If the worker implements this method, it applies the new config without restarting. If the worker does not implement this method, the host restarts the worker process with the new config (graceful shutdown then restart).

<a name="source-doc-plugins-plugin-spec--135-onevent"></a>

##### 13.5 `onEvent`

Receives one typed Paperclip domain event.

Delivery semantics:

- at least once
- plugin must be idempotent
- no global ordering guarantee across all event types
- per-entity ordering is best effort but not guaranteed after retries

<a name="source-doc-plugins-plugin-spec--136-runjob"></a>

##### 13.6 `runJob`

Runs a declared scheduled job.

The host provides:

- job key
- trigger source
- run id
- schedule metadata

<a name="source-doc-plugins-plugin-spec--137-handlewebhook"></a>

##### 13.7 `handleWebhook`

Receives inbound webhook payload routed by the host.

The host provides:

- endpoint key
- headers
- raw body
- parsed body if applicable
- request id

<a name="source-doc-plugins-plugin-spec--138-getdata"></a>

##### 13.8 `getData`

Returns plugin data requested by the plugin's own UI components.

The plugin UI calls the host bridge, which forwards the request to the worker. The worker returns typed JSON that the plugin's own frontend components render.

Input includes:

- data key (plugin-defined, e.g. `"sync-health"`, `"issue-detail"`)
- context (company id, project id, entity id, etc.)
- optional query parameters

<a name="source-doc-plugins-plugin-spec--139-performaction"></a>

##### 13.9 `performAction`

Runs an explicit plugin action initiated by the board UI.

Examples:

- "resync now"
- "link GitHub issue"
- "create branch from issue"
- "restart process"

<a name="source-doc-plugins-plugin-spec--1310-executetool"></a>

##### 13.10 `executeTool`

Runs a plugin-contributed agent tool during a run.

The host provides:

- tool name (without plugin namespace prefix)
- parsed parameters matching the tool's declared schema
- run context: agent ID, run ID, company ID, project ID
  (the project ID is an empty string when the run has no project)

The worker executes the tool and returns a typed result (string content, structured data, or error).

<a name="source-doc-plugins-plugin-spec--14-sdk-surface"></a>

#### 14. SDK Surface

Plugins do not talk to the DB directly.
Plugins do not read raw secret material from persisted config.

The SDK exposed to workers must provide typed host clients.

Required SDK clients:

- `ctx.config`
- `ctx.events`
- `ctx.jobs`
- `ctx.http`
- `ctx.secrets`
- `ctx.assets`
- `ctx.activity`
- `ctx.environmentTasks`
- `ctx.state`
- `ctx.entities`
- `ctx.projects`
- `ctx.issues`
- `ctx.agents`
- `ctx.goals`
- `ctx.data`
- `ctx.actions`
- `ctx.tools`
- `ctx.logger`

`ctx.data` and `ctx.actions` register handlers that the plugin's own UI calls through the host bridge. `ctx.data.register(key, handler)` backs `usePluginData(key)` on the frontend. `ctx.actions.register(key, handler)` backs `usePluginAction(key)`.

Plugins that need filesystem, git, terminal, or process operations handle those directly using standard Node APIs or libraries. The host provides project workspace metadata through `ctx.projects` so plugins can resolve workspace paths, but the host does not proxy low-level OS operations.

<a name="source-doc-plugins-plugin-spec--141-issue-orchestration-apis"></a>

#### 14.1 Issue Orchestration APIs

Trusted orchestration plugins can create and update Paperclip issues through `ctx.issues` instead of importing server internals. The public issue contract includes parent/project/goal links, board or agent assignees, blocker IDs, labels, billing code, request depth, execution workspace inheritance, and plugin origin metadata.

Plugins that perform durable work should declare managed Paperclip resources rather than using private plugin state:

- `agents` + `ctx.agents.managed.*` for named, invokable operators (`agents.managed` required)
- `projects` + `ctx.projects.managed.*` for stable, scoped issue/workspace ownership (`projects.managed` required)
- `routines` + `ctx.routines.managed.*` for schedule/webhook/manual execution with issue trails (`routines.managed` required)
- `skills` + `ctx.skills.managed.*` for reusable agent capabilities (`skills.managed` required)

The LLM Wiki plugin is the current reference for this pattern: it declares managed
agents, projects, routines, and skills in manifest, reconciles them per company,
and uses managed routines for periodic wiki maintenance and ingest operations.
Content-oriented plugins should follow the same model instead of running
unmanaged background loops: make the LLM-facing worker an operator-visible
managed agent, attach reusable prompt/tool guidance as managed skills, keep
operation issues in a managed project, and drive recurring work through managed
routines.

Origin rules:

- Built-in core issues keep built-in origins such as `manual` and `routine_execution`.
- Plugin-managed issues use `plugin:<pluginKey>` or a sub-kind such as `plugin:<pluginKey>:feature`.
- The host derives the default plugin origin from the installed plugin key and rejects attempts to set `plugin:<otherPluginKey>` origins.
- `originId` is plugin-defined and should be stable for idempotent generated work.

Relation and read helpers:

- `ctx.issues.relations.get(issueId, companyId)`
- `ctx.issues.relations.setBlockedBy(issueId, blockerIssueIds, companyId)`
- `ctx.issues.relations.addBlockers(issueId, blockerIssueIds, companyId)`
- `ctx.issues.relations.removeBlockers(issueId, blockerIssueIds, companyId)`
- `ctx.issues.getSubtree(issueId, companyId, options)`
- `ctx.issues.summaries.getOrchestration({ issueId, companyId, includeSubtree, billingCode })`

Governance helpers:

- `ctx.issues.assertCheckoutOwner({ issueId, companyId, actorAgentId, actorRunId })` lets plugin actions preserve agent-run checkout ownership.
- `ctx.issues.requestWakeup(issueId, companyId, options)` requests assignment wakeups through host heartbeat semantics, including terminal-status, blocker, assignee, and budget hard-stop checks.
- `ctx.issues.requestWakeups(issueIds, companyId, options)` applies the same host-owned wakeup semantics to a batch and may use an idempotency key prefix for stable coordinator retries.
- `ctx.issues.createComment(issueId, body, companyId, options)` posts a comment attributed to the plugin's own agent by default (`options.authorAgentId`). Passing `options.actorUserId` instead attributes the comment to that human company member — this requires `issue.comments.create_human_attributed` in addition to `issue.comments.create`, and the host independently verifies `actorUserId` is an active human member of the company before applying it, so a plugin can never forge attribution to an arbitrary or inactive user. A human-attributed comment on a non-terminal-status issue with an assignee also triggers the same assignee wakeup a board user's comment gets.

Plugin-originated issue, relation, document, comment, and wakeup mutations must write activity entries with `actorType: "plugin"` and details fields for `sourcePluginId`, `sourcePluginKey`, `initiatingActorType`, `initiatingActorId`, and `initiatingRunId` when a user or agent run initiated the plugin work.

Scoped API routes:

- `apiRoutes[]` declares `routeKey`, `method`, plugin-local `path`, `auth`,
  `capability`, optional checkout policy, and company resolution.
- The host enforces auth, company access, `api.routes.register`, route matching,
  and checkout policy before worker dispatch.
- The worker implements `onApiRequest(input)` and returns a JSON response shape
  `{ status?, headers?, body? }`.
- Only safe request headers are forwarded; auth/cookie headers are never passed
  to the worker.

<a name="source-doc-plugins-plugin-spec--142-example-sdk-shape"></a>

#### 14.2 Example SDK Shape

```ts
/** Top-level helper for defining a plugin with type checking */
export function definePlugin(definition: PluginDefinition): PaperclipPlugin;

/** Re-exported from Zod for config schema definitions */
export { z } from "zod";

export interface PluginContext {
  manifest: PaperclipPluginManifestV1;
  config: {
    get(companyId: string): Promise<Record<string, unknown>>;
  };
  secrets: {
    resolve(secretRef: { type: "secret_ref"; secretId: string; version?: number | "latest" }, options: { companyId: string; configPath?: string }): Promise<string>;
  };
  events: {
    on(name: string, fn: (event: unknown) => Promise<void>): void;
    on(name: string, filter: EventFilter, fn: (event: unknown) => Promise<void>): void;
    emit(name: string, payload: unknown): Promise<void>;
  };
  jobs: {
    register(key: string, input: { cron: string }, fn: (job: PluginJobContext) => Promise<void>): void;
  };
  state: {
    get(input: ScopeKey): Promise<unknown | null>;
    set(input: ScopeKey, value: unknown): Promise<void>;
    delete(input: ScopeKey): Promise<void>;
  };
  entities: {
    upsert(input: PluginEntityUpsert): Promise<void>;
    list(input: PluginEntityQuery): Promise<PluginEntityRecord[]>;
  };
  data: {
    register(key: string, handler: (params: Record<string, unknown>) => Promise<unknown>): void;
  };
  actions: {
    register(key: string, handler: (params: Record<string, unknown>) => Promise<unknown>): void;
  };
  tools: {
    register(name: string, input: PluginToolDeclaration, fn: (params: unknown, runCtx: ToolRunContext) => Promise<ToolResult>): void;
  };
  logger: {
    info(message: string, meta?: Record<string, unknown>): void;
    warn(message: string, meta?: Record<string, unknown>): void;
    error(message: string, meta?: Record<string, unknown>): void;
    debug(message: string, meta?: Record<string, unknown>): void;
  };
}

export interface EventFilter {
  projectId?: string;
  companyId?: string;
  agentId?: string;
  [key: string]: unknown;
}
```

<a name="source-doc-plugins-plugin-spec--15-capability-model"></a>

#### 15. Capability Model

Capabilities are mandatory and static.
Every plugin declares them up front.

The host enforces capabilities in the SDK layer and refuses calls outside the granted set.

<a name="source-doc-plugins-plugin-spec--151-capability-categories"></a>

#### 15.1 Capability Categories

<a name="source-doc-plugins-plugin-spec--data-read"></a>

##### Data Read

- `companies.read`
- `projects.read`
- `project.workspaces.read`
- `issues.read`
- `issue.comments.read`
- `issue.documents.read`
- `issue.relations.read`
- `issue.subtree.read`
- `agents.read`
- `goals.read`
- `activity.read`
- `costs.read`
- `issues.orchestration.read`
- `database.namespace.read`

<a name="source-doc-plugins-plugin-spec--data-write"></a>

##### Data Write

- `issues.create`
- `issues.update`
- `issue.comments.create`
- `issue.comments.create_human_attributed`
- `issue.interactions.create`
- `issue.documents.write`
- `issue.relations.write`
- `issues.checkout`
- `issues.wakeup`
- `activity.log.write`
- `metrics.write`
- `telemetry.track`
- `assets.read`
- `assets.write`
- `database.namespace.migrate`
- `database.namespace.write`
- `goals.create`
- `goals.update`
- `projects.managed`
- `routines.managed`
- `skills.managed`
- `agents.managed`
- `agents.pause`
- `agents.resume`
- `agents.invoke`
- `agent.sessions.create`
- `agent.sessions.list`
- `agent.sessions.send`
- `agent.sessions.close`

<a name="source-doc-plugins-plugin-spec--plugin-state"></a>

##### Plugin State

- `plugin.state.read`
- `plugin.state.write`

<a name="source-doc-plugins-plugin-spec--runtime--integration"></a>

##### Runtime / Integration

- `events.subscribe`
- `events.emit`
- `jobs.schedule`
- `webhooks.receive`
- `local.folders`
- `http.outbound`
- `secrets.read-ref`
- `environment.drivers.register`

<a name="source-doc-plugins-plugin-spec--agent-tools"></a>

##### Agent Tools

- `agent.tools.register`

<a name="source-doc-plugins-plugin-spec--connectors"></a>

##### Connectors

- `connectors.provide`

<a name="source-doc-plugins-plugin-spec--ui"></a>

##### UI

- `instance.settings.register`
- `ui.sidebar.register`
- `ui.page.register`
- `ui.detailTab.register`
- `ui.dashboardWidget.register`
- `ui.commentAnnotation.register`
- `ui.action.register`

<a name="source-doc-plugins-plugin-spec--152-forbidden-capabilities"></a>

#### 15.2 Forbidden Capabilities

The host must not expose capabilities for:

- approval decisions
- budget override
- auth bypass
- issue checkout lock override
- direct DB access

<a name="source-doc-plugins-plugin-spec--153-upgrade-rules"></a>

#### 15.3 Upgrade Rules

If a plugin upgrade adds capabilities:

1. the host must mark the plugin `upgrade_pending`
2. the operator must explicitly approve the new capability set
3. the new version does not become `ready` until approval completes

<a name="source-doc-plugins-plugin-spec--16-event-system"></a>

#### 16. Event System

The host must emit typed domain events that plugins may subscribe to.

Minimum event set:

- `company.created`
- `company.updated`
- `project.created`
- `project.updated`
- `project.workspace_created`
- `project.workspace_updated`
- `project.workspace_deleted`
- `issue.created`
- `issue.updated`
- `issue.comment.created`
- `issue.document.created`
- `issue.document.updated`
- `issue.document.deleted`
- `issue.relations.updated`
- `issue.checked_out`
- `issue.released`
- `issue.assignment_wakeup_requested`
- `agent.created`
- `agent.updated`
- `agent.status_changed`
- `agent.run.started`
- `agent.run.finished`
- `agent.run.failed`
- `agent.run.cancelled`
- `approval.created`
- `approval.decided`
- `budget.incident.opened`
- `budget.incident.resolved`
- `cost_event.created`
- `activity.logged`

Each event must include:

- event id
- event type
- occurred at
- actor metadata when applicable
- primary entity metadata
- typed payload

<a name="source-doc-plugins-plugin-spec--161-event-filtering"></a>

##### 16.1 Event Filtering

Plugins may provide an optional filter when subscribing to events. The filter is evaluated by the host before dispatching to the worker, so filtered-out events never cross the process boundary.

Supported filter fields:

- `projectId` — only receive events for a specific project
- `companyId` — only receive events for a specific company
- `agentId` — only receive events for a specific agent

Filters are optional. If omitted, the plugin receives all events of the subscribed type. Filters may be combined (e.g. filter by both company and project).

<a name="source-doc-plugins-plugin-spec--162-plugin-to-plugin-events"></a>

##### 16.2 Plugin-to-Plugin Events

Plugins may emit custom events using `ctx.events.emit(name, payload)`. Plugin-emitted events use a namespaced event type: `plugin.<pluginId>.<eventName>`.

Other plugins may subscribe to these events using the same `ctx.events.on()` API:

```ts
ctx.events.on("plugin.@paperclip/plugin-git.push-detected", async (event) => {
  // react to the git plugin detecting a push
});
```

Rules:

- Plugin events require the `events.emit` capability.
- Plugin events are not core domain events — they do not appear in the core activity log unless the emitting plugin explicitly logs them.
- Plugin events follow the same at-least-once delivery semantics as core events.
- The host must not allow plugins to emit events in the core namespace (events without the `plugin.` prefix).

<a name="source-doc-plugins-plugin-spec--17-scheduled-jobs"></a>

#### 17. Scheduled Jobs

Plugins may declare scheduled jobs in their manifest.

Job rules:

1. Each job has a stable `job_key`.
2. The host is the scheduler of record.
3. The host prevents overlapping execution of the same plugin/job combination unless explicitly allowed later.
4. Every job run is recorded in Postgres.
5. Failed jobs are retryable.
6. For recurring business workflows that should create visible Paperclip work, prefer managed routines and managed resources over jobs. Jobs remain useful for private plugin-runtime maintenance tasks.

<a name="source-doc-plugins-plugin-spec--18-webhooks"></a>

#### 18. Webhooks

Plugins may declare webhook endpoints in their manifest.

Webhook route shape:

- `POST /api/plugins/:pluginId/webhooks/:endpointKey`

Rules:

1. The host owns the public route.
2. The worker receives the request body through `handleWebhook`.
3. Signature verification happens in plugin code using secret refs resolved by the host.
4. Every delivery is recorded.
5. Webhook handling must be idempotent.

<a name="source-doc-plugins-plugin-spec--19-ui-extension-model"></a>

#### 19. UI Extension Model

Plugins ship their own frontend UI as a bundled React module. The host loads plugin UI into designated extension slots and provides a bridge for the plugin frontend to communicate with its own worker backend and with host APIs.

<a name="source-doc-plugins-plugin-spec--how-plugin-ui-publishing-works-in-practice"></a>

##### How Plugin UI Publishing Works In Practice

A plugin's `dist/ui/` directory contains a built React bundle. The host serves this bundle and loads it into the page when the user navigates to a plugin surface (a plugin page, a detail tab, a dashboard widget, etc.).

**The host provides, the plugin renders:**

1. The host defines **extension slots** — designated mount points in the UI where plugin components can appear (pages, tabs, widgets, sidebar entries, action bars).
2. The plugin's UI bundle exports named components for each slot it wants to fill.
3. The host mounts the plugin component into the slot, passing it a **host bridge** object.
4. The plugin component uses the bridge to fetch data from its own worker (via `getData`), call actions (via `performAction`), read host context (current company, project, entity), and use shared host UI primitives (design tokens, common components).

**Concrete example: a Linear plugin ships a dashboard widget.**

The plugin's UI bundle exports:

```tsx
// dist/ui/index.tsx
import { usePluginData, usePluginAction, MetricCard, StatusBadge } from "@paperclipai/plugin-sdk/ui";

export function DashboardWidget({ context }: PluginWidgetProps) {
  const { data, loading } = usePluginData("sync-health", { companyId: context.companyId });
  const resync = usePluginAction("resync");

  if (loading) return <Spinner />;

  return (
    <div>
      <MetricCard label="Synced Issues" value={data.syncedCount} trend={data.trend} />
      {data.mappings.map(m => (
        <StatusBadge key={m.id} label={m.label} status={m.status} />
      ))}
      <button onClick={() => resync({ companyId: context.companyId })}>Resync Now</button>
    </div>
  );
}
```

**What happens at runtime:**

1. User opens the dashboard. The host sees that the Linear plugin registered a `DashboardWidget` export.
2. The host mounts the plugin's `DashboardWidget` component into the dashboard widget slot, passing `context` (current company, user, etc.) and the bridge.
3. `usePluginData("sync-health", ...)` calls through the bridge → host → plugin worker's `getData` RPC → returns JSON → the plugin component renders it however it wants.
4. When the user clicks "Resync Now", `usePluginAction("resync")` calls through the bridge → host → plugin worker's `performAction` RPC.

**What the host controls:**

- The host decides **where** plugin components appear (which slots exist and when they mount).
- The host provides the **bridge** — plugin UI cannot make arbitrary network requests or access host internals directly.
- The host enforces **capability gates** — if a plugin's worker does not have a capability, the bridge rejects the call even if the UI requests it.
- The host provides **design tokens and shared components** via `@paperclipai/plugin-sdk/ui` so plugins can match the host's visual language without being forced to.

**What the plugin controls:**

- The plugin decides **how** to render its data — it owns its React components, layout, interactions, and state management.
- The plugin decides **what data** to fetch and **what actions** to expose.
- The plugin can use any React patterns (hooks, context, third-party component libraries) inside its bundle.

<a name="source-doc-plugins-plugin-spec--1901-plugin-ui-sdk-paperclipaiplugin-sdkui"></a>

##### 19.0.1 Plugin UI SDK (`@paperclipai/plugin-sdk/ui`)

The SDK includes a `ui` subpath export that plugin frontends import. This subpath provides:

- **Bridge hooks**: `usePluginData(key, params)`, `usePluginAction(key)`, `useHostContext()`, `useHostNavigation()`
- **Design tokens**: colors, spacing, typography, shadows matching the host theme
- **Shared components**: `MetricCard`, `StatusBadge`, `DataTable`, `Spinner`, etc.
- **Type definitions**: `PluginPageProps`, `PluginWidgetProps`, `PluginDetailTabProps`

Plugins are encouraged but not required to use the shared components. A plugin may render entirely custom UI as long as it communicates through the bridge.

`useHostNavigation()` is the supported way for plugin UI to navigate to
Paperclip-internal pages. It exposes `resolveHref(to)`, `navigate(to,
options?)`, and `linkProps(to, options?)`. Plugin links should prefer
`linkProps()` so anchors keep real `href` values for copy-link, modifier-click,
middle-click, and open-in-new-tab behavior while plain left-clicks route through
the host SPA router. The host resolves company-scoped paths against the active
company prefix without double-prefixing already-prefixed paths. Plugin UI should
not use raw same-origin `href`s or `window.location.assign()` for internal
Paperclip navigation because those can force a full document reload.

<a name="source-doc-plugins-plugin-spec--1902-bundle-isolation"></a>

##### 19.0.2 Bundle Isolation

Plugin UI bundles are loaded as standard ES modules, not iframed. This gives plugins full rendering performance and access to the host's design tokens.

Isolation rules:

- Plugin bundles must not import from host internals. They may only import from `@paperclipai/plugin-sdk/ui` and their own dependencies.
- Plugin bundles must not access `window.fetch` or `XMLHttpRequest` directly for host API calls. All host communication goes through the bridge.
- The host may enforce Content Security Policy rules that restrict plugin network access to the bridge endpoint only.
- Plugin bundles must be statically analyzable — no dynamic `import()` of URLs outside the plugin's own bundle.

If stronger isolation is needed later, the host can move to iframe-based mounting for untrusted plugins without changing the plugin's source code (the bridge API stays the same).

<a name="source-doc-plugins-plugin-spec--1903-bundle-serving"></a>

##### 19.0.3 Bundle Serving

Plugin UI bundles must be pre-built ESM. The host does not compile or transform plugin UI code at runtime.

The host serves the plugin's `dist/ui/` directory as static assets under a namespaced path:

- `/_plugins/:pluginId/ui/*`

When the host renders an extension slot, it dynamically imports the plugin's UI entry module from this path, resolves the named export declared in `ui.slots[].exportName`, and mounts it into the slot.

In development, the host may support a `devUiUrl` override in plugin config that points to a local dev server (e.g. Vite) so plugin authors can use hot-reload during development without rebuilding.

<a name="source-doc-plugins-plugin-spec--191-global-operator-routes"></a>

#### 19.1 Global Operator Routes

- `/settings/plugins`
- `/settings/plugins/:pluginId`

These routes are instance-level.

<a name="source-doc-plugins-plugin-spec--192-company-context-routes"></a>

#### 19.2 Company-Context Routes

- `/:companyPrefix/plugins/:pluginId`

These routes exist because the board UI is organized around companies even though plugin installation is global.

<a name="source-doc-plugins-plugin-spec--193-detail-tabs"></a>

#### 19.3 Detail Tabs

Plugins may add tabs to:

- project detail
- issue detail
- agent detail
- goal detail
- run detail

Recommended route pattern:

- `/:companyPrefix/<entity>/:id?tab=<plugin-tab-id>`

<a name="source-doc-plugins-plugin-spec--194-dashboard-widgets"></a>

#### 19.4 Dashboard Widgets

Plugins may add cards or sections to the dashboard.

<a name="source-doc-plugins-plugin-spec--195-sidebar-entries"></a>

#### 19.5 Sidebar Entries

Plugins may add sidebar links to:

- global plugin settings
- company-context plugin pages

<a name="source-doc-plugins-plugin-spec--1951-route-sidebars-routesidebar"></a>

##### 19.5.1 Route Sidebars (`routeSidebar`)

A `routeSidebar` slot supplies a contextual sidebar for a plugin page route
(matched by `routePath`). It **coexists** with the main app sidebar rather than
replacing it: while the route is active the host collapses the app `<Sidebar/>`
to its 64px icon rail (still hover/peek-able) and renders the plugin's
`routeSidebar` in a secondary pane, producing the layout
`[ app rail ][ route sidebar ][ content ]`. The same model applies to the
host's own company-settings sidebar.

The host owns the collapse. Plugins must not mount `RequestCollapsedSidebar` or
otherwise attempt to collapse the app sidebar from a `routeSidebar` — the host
applies the collapse while the route is mounted and restores the previous state
on navigation away. The collapse is a **hard invariant**: while a secondary
sidebar is shown the app rail is forced collapsed and its expand/toggle
affordance is hidden, *overriding* any user pin. Crucially, this force is
ephemeral — it never mutates the user's persisted expanded/collapsed preference,
so navigating back to a normal route restores exactly what the user chose.
Precedence is therefore: secondary-sidebar force > explicit user pin >
route-requested collapse (`RequestCollapsedSidebar`) > default expanded.

<a name="source-doc-plugins-plugin-spec--196-shared-components-in-paperclipaiplugin-sdkui"></a>

#### 19.6 Shared Components In `@paperclipai/plugin-sdk/ui`

The host SDK ships shared components that plugins can import to quickly build UIs that match the host's look and feel. These are convenience building blocks, not a requirement.

The SDK also exports `ActionBar`, `LogView`, and `TimeseriesChart` as placeholders. The current host does not implement them. Rendering them throws an error.

| Component | What it renders | Typical use |
|---|---|---|
| `MetricCard` | Single number with label, optional trend/sparkline | KPIs, counts, rates |
| `StatusBadge` | Inline status indicator (ok/warning/error/info) | Sync health, connection status |
| `DataTable` | Rows and columns with optional sorting and pagination | Issue lists, job history, process lists |
| `MarkdownBlock` | Rendered markdown text | Descriptions, help text, notes |
| `KeyValueList` | Label/value pairs in a definition-list layout | Entity metadata, config summary |
| `JsonTree` | Collapsible JSON tree for debugging | Raw API responses, plugin state inspection |
| `Spinner` | Loading indicator | Data fetch states |
| `FileTree` | Host-styled file/directory tree | Wiki pages, workspace files, import previews |
| `IssuesList` | Host issue list | Plugin pages that need a native issue view |
| `AssigneePicker` | Host assignee picker for agents and board users | Creating issues, assigning routines, filtering work |
| `ProjectPicker` | Host project picker | Creating issues, scoping dashboards, filtering work |
| `ManagedRoutinesList` | Host routine list | Plugin settings pages that manage routines |

Plugins may also use entirely custom components. The shared components exist to reduce boilerplate and keep visual consistency, not to limit what plugins can render.

<a name="source-doc-plugins-plugin-spec--197-error-propagation-through-the-bridge"></a>

#### 19.7 Error Propagation Through The Bridge

The bridge hooks must return structured errors so plugin UI can handle failures gracefully.

`usePluginData` returns:

```ts
{
  data: T | null;
  loading: boolean;
  error: PluginBridgeError | null;
}
```

`usePluginAction` returns an async function that either resolves with the result or throws a `PluginBridgeError`.

`PluginBridgeError` shape:

```ts
interface PluginBridgeError {
  code: "WORKER_UNAVAILABLE" | "CAPABILITY_DENIED" | "WORKER_ERROR" | "TIMEOUT" | "UNKNOWN";
  message: string;
  /** Original error details from the worker, if available */
  details?: unknown;
}
```

Error codes:

- `WORKER_UNAVAILABLE` — the plugin worker is not running (crashed, shutting down, not yet started)
- `CAPABILITY_DENIED` — the plugin does not have the required capability for this operation
- `WORKER_ERROR` — the worker returned an error from its `getData` or `performAction` handler
- `TIMEOUT` — the worker did not respond within the configured timeout
- `UNKNOWN` — unexpected bridge-level failure

The `@paperclipai/plugin-sdk/ui` subpath should also export an `ErrorBoundary` component that plugin authors can use to catch rendering errors without crashing the host page.

<a name="source-doc-plugins-plugin-spec--198-plugin-settings-ui"></a>

#### 19.8 Plugin Settings UI

Each plugin that declares an `instanceConfigSchema` in its manifest gets an auto-generated company-scoped settings form at `/settings/plugins/:pluginId`. The host renders the form from the JSON Schema for the selected company.

The auto-generated form supports:

- text inputs, number inputs, toggles, select dropdowns derived from schema types and enums
- nested objects rendered as fieldsets
- arrays rendered as repeatable field groups with add/remove controls
- secret ref fields: any schema property annotated with `"format": "secret-ref"` renders as a secret picker that stores the shared `{ type: "secret_ref", secretId, version? }` object shape and resolves through the Paperclip secret provider system rather than a plain text input
- validation messages derived from schema constraints (`required`, `minLength`, `pattern`, `minimum`, etc.)
- a "Test Connection" action if the plugin declares a `validateConfig` RPC method — the host calls it and displays the result inline

For plugins that need richer settings UX beyond what JSON Schema can express, the plugin may declare a `settingsPage` slot in `ui.slots`. When present, the host renders the plugin's own React component instead of the auto-generated form. The plugin component communicates with its worker through the standard bridge to read and write config.

Both approaches coexist: a plugin can use the auto-generated form for simple config and add a custom settings page slot for advanced configuration or operational dashboards.

For plugins that need a company-scoped settings surface, declare a `companySettingsPage` slot with a `routePath`. The host renders a sidebar item under Company Settings and mounts the component at `/:companyPrefix/company/settings/:routePath`. The page receives `companyId` and `companyPrefix` in its host context. Core settings routes such as `access`, `invites`, `environments`, and `secrets` are reserved and cannot be shadowed by plugin declarations.

<a name="source-doc-plugins-plugin-spec--20-local-tooling"></a>

#### 20. Local Tooling

Plugins that need filesystem, git, terminal, or process operations implement those directly. The host does not wrap or proxy these operations.

The host provides workspace metadata through `ctx.projects` (list workspaces, get primary workspace, resolve workspace from issue or agent/run). Plugins use this metadata to resolve local paths and then operate on the filesystem, spawn processes, shell out to `git`, or open PTY sessions using standard Node APIs or any libraries they choose.

This keeps the host lean — it does not need to maintain a parallel API surface for every OS-level operation a plugin might need. Plugins own their own logic for file browsing, git workflows, terminal sessions, and process management.

<a name="source-doc-plugins-plugin-spec--21-persistence-and-postgres"></a>

#### 21. Persistence And Postgres

<a name="source-doc-plugins-plugin-spec--211-database-principles"></a>

#### 21.1 Database Principles

1. Core Paperclip data stays in first-party tables.
2. Most plugin-owned data starts in generic extension tables.
3. Plugin data should scope to existing Paperclip objects before new tables are introduced.
4. Arbitrary third-party schema migrations are out of scope for the first plugin system.

<a name="source-doc-plugins-plugin-spec--212-core-table-reuse"></a>

#### 21.2 Core Table Reuse

If data becomes part of the actual Paperclip product model, it should become a first-party table.

Examples:

- `project_workspaces` is already first-party
- if Paperclip later decides git state is core product data, it should become a first-party table too

<a name="source-doc-plugins-plugin-spec--213-required-tables"></a>

#### 21.3 Required Tables

<a name="source-doc-plugins-plugin-spec--plugins"></a>

##### `plugins`

- `id` uuid pk
- `plugin_key` text unique not null
- `package_name` text not null
- `version` text not null
- `api_version` int not null
- `categories` text[] not null
- `manifest_json` jsonb not null
- `status` enum: `installed | ready | error | upgrade_pending`
- `install_order` int null
- `installed_at` timestamptz not null
- `updated_at` timestamptz not null
- `last_error` text null

Indexes:

- unique `plugin_key`
- `status`

<a name="source-doc-plugins-plugin-spec--plugin_config"></a>

##### `plugin_config`

- `id` uuid pk
- `plugin_id` uuid fk `plugins.id` not null
- `company_id` uuid fk `companies.id` not null
- `config_json` jsonb not null
- `created_at` timestamptz not null
- `updated_at` timestamptz not null
- `last_error` text null

Constraints:

- unique `(plugin_id, company_id)`

<a name="source-doc-plugins-plugin-spec--plugin_state"></a>

##### `plugin_state`

- `id` uuid pk
- `plugin_id` uuid fk `plugins.id` not null
- `scope_kind` enum: `instance | company | project | project_workspace | agent | issue | goal | run`
- `scope_id` uuid/text null
- `namespace` text not null
- `state_key` text not null
- `value_json` jsonb not null
- `updated_at` timestamptz not null

Constraints:

- unique `(plugin_id, scope_kind, scope_id, namespace, state_key)`

Examples:

- Linear external IDs keyed by `issue`
- GitHub sync cursors keyed by `project`
- file browser preferences keyed by `project_workspace`
- git branch metadata keyed by `project_workspace`
- process metadata keyed by `project_workspace` or `run`

<a name="source-doc-plugins-plugin-spec--plugin_jobs"></a>

##### `plugin_jobs`

- `id` uuid pk
- `plugin_id` uuid fk `plugins.id` not null
- `scope_kind` enum nullable
- `scope_id` uuid/text null
- `job_key` text not null
- `schedule` text null
- `status` enum: `idle | queued | running | error`
- `next_run_at` timestamptz null
- `last_started_at` timestamptz null
- `last_finished_at` timestamptz null
- `last_succeeded_at` timestamptz null
- `last_error` text null

Constraints:

- unique `(plugin_id, scope_kind, scope_id, job_key)`

<a name="source-doc-plugins-plugin-spec--plugin_job_runs"></a>

##### `plugin_job_runs`

- `id` uuid pk
- `plugin_job_id` uuid fk `plugin_jobs.id` not null
- `plugin_id` uuid fk `plugins.id` not null
- `status` enum: `queued | running | succeeded | failed | cancelled`
- `trigger` enum: `schedule | manual | retry`
- `started_at` timestamptz null
- `finished_at` timestamptz null
- `error` text null
- `details_json` jsonb null

Indexes:

- `(plugin_id, started_at desc)`
- `(plugin_job_id, started_at desc)`

<a name="source-doc-plugins-plugin-spec--plugin_webhook_deliveries"></a>

##### `plugin_webhook_deliveries`

- `id` uuid pk
- `plugin_id` uuid fk `plugins.id` not null
- `scope_kind` enum nullable
- `scope_id` uuid/text null
- `endpoint_key` text not null
- `status` enum: `received | processed | failed | ignored`
- `request_id` text null
- `headers_json` jsonb null
- `body_json` jsonb null
- `received_at` timestamptz not null
- `handled_at` timestamptz null
- `response_code` int null
- `error` text null

Indexes:

- `(plugin_id, received_at desc)`
- `(plugin_id, endpoint_key, received_at desc)`

<a name="source-doc-plugins-plugin-spec--plugin_entities-optional-but-recommended"></a>

##### `plugin_entities` (optional but recommended)

- `id` uuid pk
- `plugin_id` uuid fk `plugins.id` not null
- `entity_type` text not null
- `scope_kind` enum not null
- `scope_id` uuid/text null
- `external_id` text null
- `title` text null
- `status` text null
- `data_json` jsonb not null
- `created_at` timestamptz not null
- `updated_at` timestamptz not null

Indexes:

- `(plugin_id, entity_type, external_id)` unique when `external_id` is not null
- `(plugin_id, scope_kind, scope_id, entity_type)`

Use cases:

- imported Linear issues
- imported GitHub issues
- plugin-owned process records
- plugin-owned external metric bindings

<a name="source-doc-plugins-plugin-spec--214-activity-log-changes"></a>

#### 21.4 Activity Log Changes

The activity log should extend `actor_type` to include `plugin`.

New actor enum:

- `agent`
- `user`
- `system`
- `plugin`

Plugin-originated mutations should write:

- `actor_type = plugin`
- `actor_id = <plugin-id>`
- details include `sourcePluginId` and `sourcePluginKey`
- details include `initiatingActorType`, `initiatingActorId`, and `initiatingRunId` when a user or agent run triggered the plugin work

<a name="source-doc-plugins-plugin-spec--215-plugin-migrations"></a>

#### 21.5 Plugin Migrations

The first plugin system does not allow arbitrary third-party migrations.

Later, if custom tables become necessary, the system may add a trusted-module-only migration path.

<a name="source-doc-plugins-plugin-spec--22-secrets"></a>

#### 22. Secrets

Plugin config must never persist raw secret values.

Rules:

1. Plugin config stores shared `{ type: "secret_ref", secretId, version? }` refs only. Legacy UUID string refs are rejected.
2. Save-time validation rejects refs to secrets outside the selected company.
3. Secret refs resolve through the existing Paperclip secret provider system using explicit `companyId`.
4. Plugin workers receive resolved secrets only at execution time, and resolution writes `secret_access_events` with `consumerType: "plugin_worker"`.
5. Secret values must never be written to:
   - plugin config JSON
   - activity logs
   - webhook delivery rows
   - error messages

<a name="source-doc-plugins-plugin-spec--23-auditing"></a>

#### 23. Auditing

All plugin-originated mutating actions must be auditable.

Minimum requirements:

- activity log entry for every mutation
- job run history
- webhook delivery history
- plugin health page
- install/upgrade history in `plugins`

<a name="source-doc-plugins-plugin-spec--24-operator-ux"></a>

#### 24. Operator UX

<a name="source-doc-plugins-plugin-spec--241-global-settings"></a>

#### 24.1 Global Settings

Global plugin settings page must show:

- installed plugins
- versions
- status
- requested capabilities
- current errors
- install/upgrade/remove actions

<a name="source-doc-plugins-plugin-spec--242-plugin-settings-page"></a>

#### 24.2 Plugin Settings Page

Each plugin may expose:

- config form derived from `instanceConfigSchema`
- health details
- recent job history
- recent webhook history
- capability list

Route:

- `/settings/plugins/:pluginId`

<a name="source-doc-plugins-plugin-spec--243-company-context-plugin-page"></a>

#### 24.3 Company-Context Plugin Page

Each plugin may expose a company-context main page:

- `/:companyPrefix/plugins/:pluginId`

This page is where board users do most day-to-day work.

<a name="source-doc-plugins-plugin-spec--244-company-settings-plugin-page"></a>

#### 24.4 Company Settings Plugin Page

Each ready plugin may expose a company settings page:

- `/:companyPrefix/company/settings/:routePath`

The host adds a matching Company Settings sidebar item using the slot `displayName`. Plugin settings route segments are single-segment slugs and must not collide with core company settings pages.

<a name="source-doc-plugins-plugin-spec--25-uninstall-and-data-lifecycle"></a>

#### 25. Uninstall And Data Lifecycle

When a plugin is uninstalled, the host must handle plugin-owned data explicitly.

<a name="source-doc-plugins-plugin-spec--251-uninstall-process"></a>

##### 25.1 Uninstall Process

1. The host sends `shutdown()` to the worker and follows the graceful shutdown policy.
2. The host marks the plugin status `uninstalled` in the `plugins` table (soft delete).
3. Plugin-owned data (`plugin_state`, `plugin_entities`, `plugin_jobs`, `plugin_job_runs`, `plugin_webhook_deliveries`, `plugin_config`) is retained for a configurable grace period (default: 30 days).
4. During the grace period, the operator can reinstall the same plugin and recover its state.
5. After the grace period, the host purges all plugin-owned data for the uninstalled plugin.
6. The operator may force-purge immediately via CLI: `npx paperclipai plugin purge <plugin-id>`.

<a name="source-doc-plugins-plugin-spec--252-upgrade-data-considerations"></a>

##### 25.2 Upgrade Data Considerations

Plugin upgrades do not automatically migrate plugin state. If a plugin's `value_json` shape changes between versions:

- The plugin worker is responsible for migrating its own state on first access after upgrade.
- The host does not run plugin-defined schema migrations.
- Plugins should version their state keys or use a schema version field inside `value_json` to detect and handle format changes.

<a name="source-doc-plugins-plugin-spec--253-upgrade-lifecycle"></a>

##### 25.3 Upgrade Lifecycle

When upgrading a plugin:

1. The host sends `shutdown()` to the old worker.
2. The host waits for the old worker to drain in-flight work (respecting the shutdown deadline).
3. Any in-flight jobs that do not complete within the deadline are marked `cancelled`.
4. The host installs the new version and starts the new worker.
5. If the new version adds capabilities, the plugin enters `upgrade_pending` and the operator must approve before the new worker becomes `ready`.

<a name="source-doc-plugins-plugin-spec--254-hot-plugin-lifecycle"></a>

##### 25.4 Hot Plugin Lifecycle

Plugin install, uninstall, upgrade, and config changes **must** take effect without restarting the Paperclip server. This is a normative requirement, not optional.

The architecture already supports this — plugins run as out-of-process workers with dynamic ESM imports, IPC bridges, and host-managed routing tables. This section makes the requirement explicit so implementations do not regress.

<a name="source-doc-plugins-plugin-spec--2541-hot-install"></a>

###### 25.4.1 Hot Install

When a plugin is installed at runtime:

1. The host resolves and validates the manifest without stopping existing services.
2. The host spawns a new worker process for the plugin.
3. The host registers the plugin's event subscriptions, job schedules, webhook endpoints, and agent tool declarations in the live routing tables.
4. The host loads the plugin's UI bundle path into the extension slot registry so the frontend can discover it on the next navigation or via a live notification.
5. The plugin enters `ready` status (or `upgrade_pending` if capability approval is required).

No other plugin or host service is interrupted.

<a name="source-doc-plugins-plugin-spec--2542-hot-uninstall"></a>

###### 25.4.2 Hot Uninstall

When a plugin is uninstalled at runtime:

1. The host sends `shutdown()` and follows the graceful shutdown policy (Section 12.5).
2. The host removes the plugin's event subscriptions, job schedules, webhook endpoints, and agent tool declarations from the live routing tables.
3. The host removes the plugin's UI bundle from the extension slot registry. Any currently mounted plugin UI components are unmounted and replaced with a placeholder or removed entirely.
4. The host marks the plugin `uninstalled` and starts the data retention grace period (Section 25.1).

No server restart is needed.

<a name="source-doc-plugins-plugin-spec--2543-hot-upgrade"></a>

###### 25.4.3 Hot Upgrade

When a plugin is upgraded at runtime:

1. The host follows the upgrade lifecycle (Section 25.3) — shut down old worker, start new worker.
2. If the new version changes event subscriptions, job schedules, webhook endpoints, or agent tools, the host atomically swaps the old registrations for the new ones.
3. If the new version ships an updated UI bundle, the host invalidates any cached bundle assets and notifies the frontend to reload plugin UI components. Active users see the updated UI on next navigation or via a live refresh notification.
4. If the manifest `apiVersion` is unchanged and no new capabilities are added, the upgrade completes without operator interaction.

<a name="source-doc-plugins-plugin-spec--2544-hot-config-change"></a>

###### 25.4.4 Hot Config Change

When an operator updates a plugin config for a company at runtime:

1. The host validates that any shared `{ type: "secret_ref", secretId, version? }` refs belong to that company, then writes the new config to `plugin_config`.
2. The host syncs plugin secret bindings in `company_secret_bindings` under `(company_id, target_type = "plugin", target_id = plugin_id)`.
3. The host sends a `configChanged` notification with `companyId` to the running worker via IPC.
4. The worker reads the config through `ctx.config.get(companyId)` and applies it without restarting. If the plugin needs to re-initialize connections (e.g. a new API token), it does so internally.
5. If the plugin does not handle `configChanged`, the host restarts the worker process; the worker must still request company-scoped config explicitly.

<a name="source-doc-plugins-plugin-spec--2545-frontend-cache-invalidation"></a>

###### 25.4.5 Frontend Cache Invalidation

The host must version plugin UI bundle URLs (e.g. `/_plugins/:pluginId/ui/:version/*` or content-hash-based paths) so that browser caches do not serve stale bundles after upgrade or reinstall.

The host should emit a `plugin.ui.updated` event that the frontend listens for to trigger re-import of updated plugin modules without a full page reload.

<a name="source-doc-plugins-plugin-spec--2546-worker-process-management"></a>

###### 25.4.6 Worker Process Management

The host's plugin process manager must support:

- starting a worker for a newly installed plugin without affecting other workers
- stopping a worker for an uninstalled plugin without affecting other workers
- replacing a worker during upgrade (stop old, start new) atomically from the routing table's perspective
- restarting a worker after crash without operator intervention (with backoff)

Each worker process is independent. There is no shared process pool or batch restart mechanism.

<a name="source-doc-plugins-plugin-spec--26-plugin-observability"></a>

#### 26. Plugin Observability

<a name="source-doc-plugins-plugin-spec--261-logging"></a>

##### 26.1 Logging

Plugin workers use `ctx.logger` to emit structured logs. The host captures these logs and stores them in a queryable format.

Log storage rules:

- Plugin logs are stored in a `plugin_logs` table or appended to a log file under the plugin's data directory.
- Each log entry includes: plugin ID, timestamp, level, message, and optional structured metadata.
- Logs are queryable from the plugin settings page in the UI.
- Logs have a configurable retention period (default: 7 days).
- The host captures `stdout` and `stderr` from the worker process as fallback logs even if the worker does not use `ctx.logger`.

<a name="source-doc-plugins-plugin-spec--262-health-dashboard"></a>

##### 26.2 Health Dashboard

The plugin settings page must show:

- current worker status (running, error, stopped)
- uptime since last restart
- recent log entries
- job run history with success/failure rates
- webhook delivery history with success/failure rates
- last health check result and diagnostics
- resource usage if available (memory, CPU)

<a name="source-doc-plugins-plugin-spec--263-alerting"></a>

##### 26.3 Alerting

The host should emit internal events when plugin health degrades. These use the `plugin.*` namespace (not core domain events) and do not appear in the core activity log:

- `plugin.health.degraded` — worker reporting errors or failing health checks
- `plugin.health.recovered` — worker recovered from error state
- `plugin.worker.crashed` — worker process exited unexpectedly
- `plugin.worker.restarted` — worker restarted after crash

These events can be consumed by other plugins (e.g. a notification plugin) or surfaced in the dashboard.

<a name="source-doc-plugins-plugin-spec--27-plugin-development-and-testing"></a>

#### 27. Plugin Development And Testing

<a name="source-doc-plugins-plugin-spec--271-paperclipaiplugin-test-harness"></a>

##### 27.1 `@paperclipai/plugin-test-harness`

The host should publish a test harness package that plugin authors use for local development and testing.

The test harness provides:

- a mock host that implements the full SDK interface (`ctx.config`, `ctx.events`, `ctx.state`, etc.)
- ability to send synthetic events and verify handler responses
- ability to trigger job runs and verify side effects
- ability to simulate `getData` and `performAction` calls as if coming from the UI bridge
- ability to simulate `executeTool` calls as if coming from an agent run
- in-memory state and entity stores for assertions
- configurable capability sets for testing capability denial paths

Example usage:

```ts
import { createTestHarness } from "@paperclipai/plugin-test-harness";
import manifest from "../dist/manifest.js";
import { register } from "../dist/worker.js";

const harness = createTestHarness({ manifest, capabilities: manifest.capabilities });
await register(harness.ctx);

// Simulate an event
await harness.emit("issue.created", { issueId: "iss-1", projectId: "proj-1" });

// Verify state was written
const state = await harness.state.get({ pluginId: manifest.id, scopeKind: "issue", scopeId: "iss-1", namespace: "sync", stateKey: "external-id" });
expect(state).toBeDefined();

// Simulate a UI data request
const data = await harness.getData("sync-health", { companyId: "comp-1" });
expect(data.syncedCount).toBeGreaterThan(0);
```

<a name="source-doc-plugins-plugin-spec--272-local-plugin-development"></a>

##### 27.2 Local Plugin Development

For developing a plugin against a running Paperclip instance:

- The operator installs the plugin from a local path: `npx paperclipai plugin install ./path/to/plugin`
- The host watches the plugin directory for changes and restarts the worker on rebuild.
- `devUiUrl` in plugin config can point to a local Vite dev server for UI hot-reload.
- The plugin settings page shows real-time logs from the worker for debugging.

<a name="source-doc-plugins-plugin-spec--273-plugin-starter-template"></a>

##### 27.3 Plugin Starter Template

The host should publish a starter template (`create-paperclip-plugin`) that scaffolds:

- `package.json` with correct `paperclipPlugin` keys
- manifest with placeholder values
- worker entry with SDK type imports and example event handler
- UI entry with example `DashboardWidget` using bridge hooks
- test file using the test harness
- build configuration (esbuild or similar) for both worker and UI bundles
- `.gitignore` and `tsconfig.json`

<a name="source-doc-plugins-plugin-spec--28-example-mappings"></a>

#### 28. Example Mappings

This spec directly supports the following plugin types:

- `@paperclip/plugin-workspace-files`
- `@paperclip/plugin-terminal`
- `@paperclip/plugin-git`
- `@paperclip/plugin-linear`
- `@paperclip/plugin-github-issues`
- `@paperclip/plugin-grafana`
- `@paperclip/plugin-runtime-processes`
- `@paperclip/plugin-stripe`

<a name="source-doc-plugins-plugin-spec--29-compatibility-and-versioning"></a>

#### 29. Compatibility And Versioning

<a name="source-doc-plugins-plugin-spec--291-api-version-rules"></a>

##### 29.1 API Version Rules

1. Host supports one or more explicit plugin API versions.
2. Plugin manifest declares exactly one `apiVersion`.
3. Host rejects unsupported versions at install time.
4. Plugin upgrades are explicit operator actions.
5. Capability expansion requires explicit operator approval.

Compatibility includes what a plugin can do with a value. For each host call,
worker hook, notification, or UI export, specify who provides it, when it is
available, which capabilities and company scope apply, and how absence or
failure is reported. For references and stateful operations, include the
lifetime, ownership, and behavior on retry or recovery.

Keep those guarantees for existing plugins within an API version. Negotiate
an incompatible behavior explicitly or introduce a new version. A change in
host storage, routing, or execution location cannot opt a plugin into a new
contract.

Use the SDK method lists, host handlers, and UI exports for shared checks.
When behavior changes, exercise the affected operation from the consumer's
side in its existing suite. Check the observable result or refusal, including
whether the consumer can use a returned reference within its promised scope.

<a name="source-doc-plugins-plugin-spec--292-sdk-versioning"></a>

##### 29.2 SDK Versioning

The host publishes a single SDK package for plugin authors:

- `@paperclipai/plugin-sdk` — the complete plugin SDK

The package uses subpath exports to separate worker and UI concerns:

- `@paperclipai/plugin-sdk` — worker-side SDK (context, events, state, tools, logger, `definePlugin`, `z`)
- `@paperclipai/plugin-sdk/ui` — frontend SDK (bridge hooks, shared components, design tokens)

A single package simplifies dependency management for plugin authors — one dependency, one version, one changelog. The subpath exports keep bundle separation clean: worker code imports from the root, UI code imports from `/ui`. Build tools tree-shake accordingly so the worker bundle does not include React components and the UI bundle does not include worker-only code.

Versioning rules:

1. **Semver**: The SDK follows strict semantic versioning. Major version bumps indicate breaking changes to either the worker or UI surface; minor versions add new features backwards-compatibly; patch versions are bug fixes only.
2. **Tied to API version**: Each major SDK version corresponds to exactly one plugin `apiVersion`. When `@paperclipai/plugin-sdk@2.x` ships, it targets `apiVersion: 2`. Plugins built with SDK 1.x continue to declare `apiVersion: 1`.
3. **Host multi-version support**: The host must support at least the current and one previous `apiVersion` simultaneously. This means plugins built against the previous SDK major version continue to work without modification. The host maintains separate IPC protocol handlers for each supported API version.
4. **Minimum SDK version in manifest**: Plugins declare `sdkVersion` in the manifest as a semver range (e.g. `">=1.4.0 <2.0.0"`). The host validates this at install time and warns if the plugin's declared range is outside the host's supported SDK versions.
5. **Deprecation timeline**: When a new `apiVersion` ships, the previous version enters a deprecation period of at least 6 months. During this period:
   - The host continues to load plugins targeting the deprecated version.
   - The host logs a deprecation warning at plugin startup.
   - The plugin settings page shows a banner indicating the plugin should be upgraded.
   - After the deprecation period ends, the host may drop support for the old version in a future release.
6. **SDK changelog and migration guides**: Each major SDK release must include a migration guide documenting every breaking change, the new API surface, and a step-by-step upgrade path for plugin authors.
7. **UI surface stability**: Breaking changes to shared UI components (removing a component, changing required props) or design tokens require a major version bump just like worker API changes. The single-package model means both surfaces are versioned together, avoiding drift between worker and UI compatibility.

<a name="source-doc-plugins-plugin-spec--293-version-compatibility-matrix"></a>

##### 29.3 Version Compatibility Matrix

The host should publish a compatibility matrix:

| Host Version | Supported API Versions | SDK Range |
|---|---|---|
| 1.0 | 1 | 1.x |
| 2.0 | 1, 2 | 1.x, 2.x |
| 3.0 | 2, 3 | 2.x, 3.x |

This matrix is published in the host docs and queryable via `GET /api/plugins/compatibility`.

<a name="source-doc-plugins-plugin-spec--294-plugin-author-workflow"></a>

##### 29.4 Plugin Author Workflow

When a new SDK version is released:

1. Plugin author updates `@paperclipai/plugin-sdk` dependency.
2. Plugin author follows the migration guide to update code.
3. Plugin author updates `apiVersion` and `sdkVersion` in the manifest.
4. Plugin author publishes a new plugin version.
5. Operators upgrade the plugin on their instances. The old version continues to work until explicitly upgraded.

<a name="source-doc-plugins-plugin-spec--30-recommended-delivery-order"></a>

#### 30. Recommended Delivery Order

<a name="source-doc-plugins-plugin-spec--phase-1"></a>

#### Phase 1

- plugin manifest
- install/list/remove/upgrade CLI
- global settings UI
- plugin process manager
- capability enforcement
- `plugins`, `plugin_config`, `plugin_state`, `plugin_jobs`, `plugin_job_runs`, `plugin_webhook_deliveries`
- event bus
- jobs
- webhooks
- settings page
- plugin UI bundle loading, host bridge, and `@paperclipai/plugin-sdk/ui`
- extension slot mounting for pages, tabs, widgets, sidebar entries
- bridge error propagation (`PluginBridgeError`)
- auto-generated settings form from `instanceConfigSchema`
- plugin-contributed agent tools
- plugin-to-plugin events (`plugin.<pluginId>.*` namespace)
- event filtering
- graceful shutdown with configurable deadlines
- plugin logging and health dashboard
- `@paperclipai/plugin-test-harness`
- `create-paperclip-plugin` starter template
- uninstall with data retention grace period
- hot plugin lifecycle (install, uninstall, upgrade, config change without server restart)
- SDK versioning with multi-version host support and deprecation policy

This phase is enough for:

- Linear
- GitHub Issues
- Grafana
- Stripe
- file browser
- terminal
- git workflow
- process/server tracking

Workspace plugins (file browser, terminal, git, process tracking) do not require additional host APIs — they resolve workspace paths through `ctx.projects` and handle filesystem, git, PTY, and process operations directly.

<a name="source-doc-plugins-plugin-spec--phase-2"></a>

#### Phase 2

- optional `plugin_entities`
- richer action systems
- trusted-module migration path if truly needed
- iframe-based isolation for untrusted plugin UI bundles
- plugin ecosystem/distribution work

<a name="source-doc-plugins-plugin-spec--31-final-design-decision"></a>

#### 31. Final Design Decision

Paperclip should not implement a generic in-process hook bag modeled directly after local coding tools.

Paperclip should implement:

- trusted platform modules for low-level host integration
- globally installed out-of-process plugins for additive instance-wide capabilities
- plugin-contributed agent tools (namespaced, capability-gated)
- plugin-shipped UI bundles rendered in host extension slots via a typed bridge with structured error propagation
- auto-generated settings UI from config schema, with custom settings pages as an option
- plugin-to-plugin events for cross-plugin coordination
- server-side event filtering for efficient event routing
- plugins own their local tooling logic (filesystem, git, terminal, processes) directly
- generic extension tables for most plugin state
- graceful shutdown, uninstall data lifecycle, and plugin observability
- hot plugin lifecycle — install, uninstall, upgrade, and config changes without server restart
- SDK versioning with multi-version host support and a clear deprecation policy
- test harness and starter template for low authoring friction
- strict preservation of core governance and audit rules

That is the complete target design for the Paperclip plugin system.

<a name="source-doc-plugins-plugin-spec--browser-websocket-api-routes"></a>

##### Browser WebSocket API routes

A scoped API route may declare `transport: "websocket"` with `method: "GET"`
and `auth: "board"`. Its upgrade runs through the ordinary HTTP authentication
and company checks and requires a trusted browser Origin. Use
`companyResolution: { from: "agent", param: "agentId" }` to apply the existing
`agent:read` decision to the agent selected by the path.

The worker's `onApiRequest` returns `{ websocket: { url, headers } }` for an
available upstream. The URL must use WSS. These connection details remain in
trusted server memory and are never returned to the browser as JSON. Browser
cookies and Origin are not forwarded. Worker response headers cannot override
WebSocket negotiation or forwarding headers. A failure can return an HTTP error
status without an upstream. Ordinary HTTP requests cannot open this transport.

The host pipes binary frames with socket backpressure, closes both ends on
disconnect or worker shutdown, and limits each connection to five minutes.
Clients may reconnect; every reconnect repeats authorization and worker
resolution. The route's worker must resolve targets from its trusted resource
bindings rather than accepting upstream addresses from browser parameters.

The transport carries opaque text and binary WebSocket frames. For example,
a plugin can declare `/channels/:channelId` for build output, metrics, or a
remote tool protocol. The worker receives the route key and parameters and
selects the upstream; Core does not interpret channel contents or require an
agent resource. WebSocket routes support query or entity-based company
resolution; body-based resolution is rejected because browser upgrade requests
cannot send a request body. Ordinary HTTP routes retain body-based resolution.

Agent detail-tab contributions are also independent of WebSockets. Any plugin
can mount a detail component, including a report or notes view backed by its
normal JSON API or UI bridge. The sidebar and detail page select declared slots
by plugin key and slot ID, with no knowledge of the component's subject.

---

<a name="source-doc-plugins-sandbox-provider-capabilities"></a>

## Sandbox provider capability contract

来源 `doc/plugins/SANDBOX_PROVIDER_CAPABILITIES.md`

<a name="source-doc-plugins-sandbox-provider-capabilities--sandbox-provider-capability-contract"></a>

### Sandbox provider capability contract

A sandbox provider plugin declares an environment driver with
`kind: "sandbox_provider"`. Each driver can declare a set of optional sandbox
capabilities. This document is the contract for a third-party provider author.
It states what to declare, which worker methods each capability needs, what an
omitted key means, and when the host narrows or denies a capability.

Read [Sandbox file-sync lifecycle hooks](SANDBOX_FILE_SYNC_HOOKS.md) for the
native file-transfer hooks. Read the driver declaration shape in
[the plugin specification](#source-doc-plugins-plugin-spec).

<a name="source-doc-plugins-sandbox-provider-capabilities--agent-concurrency"></a>

#### Agent concurrency

A plugin Runner task driver can set `defaultMaxConcurrentRuns` to an integer
from 1 to 50. When Core hires an agent on that driver, it saves the declared
value in `runtimeConfig.heartbeat.maxConcurrentRuns` unless the caller supplied
a limit. This also applies when the agent inherits the instance environment.
Drivers that omit the field use the Core default. Changing the declaration
affects future hires. Provider-specific single-run limits still apply.

<a name="source-doc-plugins-sandbox-provider-capabilities--fresh-lease-acquisition-timeout"></a>

#### Fresh lease acquisition timeout

A driver can declare `defaultAcquireTimeoutMs` as a positive integer of at most
86,400,000 milliseconds. The host uses it for `environmentAcquireLease` when the
resolved config has no positive finite numeric `timeoutMs`. A positive numeric
`bridgeRequestTimeoutMs` can extend that budget. The host adds 30 seconds for RPC
overhead. This applies to both sandbox providers and generic plugin drivers.

Daytona declares 300,000 milliseconds, and its host RPC can therefore wait 330
seconds instead of the worker's normal 30 seconds. The worker itself caps one
fresh acquisition at 180 seconds. Creation, workspace setup, shell detection,
expiry setup, and inline failure cleanup share that cap. A create that has not
returned after 90 seconds is looked up once by its creation name: a sandbox that
has started is adopted and setup continues, one still preparing its snapshot
keeps waiting within the cap, and any other state ends the attempt. On timeout
the provider returns the attempt's scoped cleanup record and an acquisition
diagnostic whose elapsed time has reached the expired budget. The host treats
that diagnostic as a transient provider failure (`environment_provider_unavailable`),
so the run is retried with the bounded bootstrap budget while the creation
reconciler removes the abandoned allocation. Late SDK results cannot admit the
lease or start the next setup phase, and a late SDK failure never deletes an
adopted sandbox.
Drivers that omit the declaration keep the existing fallback. The host does not
infer this budget from config-schema defaults: a field named `timeoutMs` can
describe sandbox lifetime instead of the time needed to acquire it.

For reusable sandbox acquisition, the host also uses this budget for
`environmentResumeLease`, with the same explicit-config precedence, bridge
extension, and RPC margin. Resume attempts and transient retries share one
deadline. Without a configured or declared budget, resume keeps its one-minute
host default. Generic plugin-driver resume keeps its existing behavior.

This declaration does not change provider config, lease expiry, or other
lifecycle calls. Providers must still enforce their operation timeouts and
report uncertain allocations for cleanup. A bundled plugin must bump its
manifest version when adding the field so existing installations receive it.

<a name="source-doc-plugins-sandbox-provider-capabilities--how-the-host-resolves-an-effective-capability"></a>

#### How the host resolves an effective capability

The host never trusts a declaration alone. For every run it resolves each
capability as the intersection of three inputs:

```
effective = verified ∩ declared ∩ narrowing
```

- **verified** — the methods the live worker advertised in
  `InitializeResult.supportedMethods`. The host maps each capability to the
  worker methods it needs (see the table below). A capability is verified only
  when the worker advertises every required method. An empty or missing method
  list verifies nothing, so every capability resolves `false`.
- **declared** — the values in the driver declaration. A declared key is
  optional (see the next section).
- **narrowing** — a per-run restriction from the lease policy or the resolved
  provider config. A narrowing can only remove a capability, never add one.

A capability is effective only when all three allow it. A declaration therefore
never grants a capability that the worker did not verify.

<a name="source-doc-plugins-sandbox-provider-capabilities--the-declaration-is-optional-and-partial"></a>

#### The declaration is optional and partial

Declare capabilities through the nested `sandboxCapabilities` object on the
driver declaration:

```ts
environmentDrivers: [
  {
    driverKey: "my-provider",
    kind: "sandbox_provider",
    displayName: "My Provider",
    configSchema: { type: "object", properties: {} },
    sandboxCapabilities: {
      reusableLeases: true,
      nativeSyncIn: true,
      nativeSyncOut: true,
      persistentProcessSessions: false,
      independentControlCommands: false,
      incrementalSessionOutput: false,
    },
  },
]
```

Every key is optional. For a valid, identified provider each key has one of three
states:

- **Omitted** — the host defers to verified worker discovery. The capability is
  effective when the worker advertises the required methods and no narrowing
  removes it. Omission is the correct default for a provider that follows the
  standard method contract. `reusableLeases` and `incrementalSessionOutput` are
  the two exceptions: an omitted key never grants either capability. Both are
  opt-in (see the next two sections).
- **`false`** — the host narrows the capability to off. The capability is never
  effective, even when the worker advertises the required methods.
- **`true`** — the host still requires the verified prerequisites. A `true`
  value never grants a capability without them. It documents intent and lets the
  host present the capability, but the worker must still advertise the required
  methods.

<a name="source-doc-plugins-sandbox-provider-capabilities--reusable-leases-need-an-explicit-opt-in"></a>

#### Reusable leases need an explicit opt-in

Reusable leases are the exception to the omission rule above. The host grants
reusable-lease acquisition only when the declaration sets `reusableLeases` to
`true`. The provider opts in through one of two fields:

- the nested `sandboxCapabilities.reusableLeases: true`, or
- the legacy `supportsReusableLeases: true`.

An omitted key leaves `reusableLeases` unset. An unset key does not make the
provider eligible for reusable-lease acquisition, and it does not advertise
provider-level reusable support. The host then always creates an ephemeral lease.

The opt-in never removes the other prerequisites. The worker must still verify
all three lifecycle methods, `environmentResumeLease`, `environmentReleaseLease`,
and `environmentDestroyLease`, and per-run narrowing still applies.

The two opt-in fields have a fixed precedence. The host keeps the legacy
`supportsReusableLeases` field for backward compatibility, and it folds the field
into `sandboxCapabilities.reusableLeases`.

- When only `supportsReusableLeases` is present, the host reads it as
  `reusableLeases`.
- When both `supportsReusableLeases` and `sandboxCapabilities.reusableLeases` are
  present, the nested value wins.

A manifest with legacy `true` and nested `false` therefore resolves to `false`.
Prefer the nested `sandboxCapabilities.reusableLeases` in a new manifest.

<a name="source-doc-plugins-sandbox-provider-capabilities--incremental-session-output-needs-an-explicit-opt-in"></a>

#### Incremental session output needs an explicit opt-in

Incremental session output is the second exception to the omission rule. The host
selects the session-output streaming path only when the declaration sets
`incrementalSessionOutput` to `true`. An omitted key resolves the capability to
`false`, so the host keeps the output-file poll path.

The reason is that this key is a behavioral guarantee, not a worker-method
property. A generic one-shot provider can keep persistent process sessions and run
independent control commands, yet it never emits incremental stdout and stderr
from a live session. The two broad capabilities do not imply incremental output,
so the host requires the provider to declare the behavior. A provider that streams
incremental session output declares `sandboxCapabilities.incrementalSessionOutput:
true`; every other provider omits the key and keeps the poll path.

The opt-in never removes the prerequisites. The worker must still verify
`environmentExecute`, and per-run narrowing still applies. A config-resolution
failure narrows the capability to off (see [Failure behavior](#source-doc-plugins-sandbox-provider-capabilities--failure-behavior)).

<a name="source-doc-plugins-sandbox-provider-capabilities--the-capabilities-and-their-worker-method-prerequisites"></a>

#### The capabilities and their worker-method prerequisites

| Capability | Required worker methods | Meaning |
| --- | --- | --- |
| `reusableLeases` | `environmentResumeLease`, `environmentReleaseLease`, **and** `environmentDestroyLease` | The host retains a provider lease and resumes it across runs. |
| `nativeSyncIn` | `environmentSyncIn` | The host transfers files into the sandbox through the native inbound hook. |
| `nativeSyncOut` | `environmentSyncOut` | The host transfers files out of the sandbox through the native outbound hook. |
| `persistentProcessSessions` | `environmentExecute` | The provider keeps a persistent process session open across commands. |
| `independentControlCommands` | `environmentExecute` | The provider runs a one-shot control command beside a long-lived command. |
| `incrementalSessionOutput` | `environmentExecute` | The provider streams incremental stdout and stderr from a live session. Opt-in: an omitted key resolves `false`. |

Reusable leases need all three lifecycle methods. The host resumes a lease with
`environmentResumeLease`, ends it with `environmentReleaseLease`, and tears down a
stale lease with `environmentDestroyLease`. The reuse path destroys a stale lease
when a resume fails, so a provider that cannot destroy a lease would strand it. A
worker that omits any of the three methods never gets reusable leases, even with a
positive declaration. The host then always creates an ephemeral lease.

The host advertises and consumes the two native sync methods as a pair. Define
both or neither. See [Sandbox file-sync lifecycle hooks](SANDBOX_FILE_SYNC_HOOKS.md).

<a name="source-doc-plugins-sandbox-provider-capabilities--target-and-config-narrowing"></a>

#### Target and config narrowing

A narrowing removes a capability that the provider verified and declared but that
this run cannot use.

- **Ephemeral lease policy.** A lease that the host does not retain never reuses.
  The host narrows `reusableLeases` to off for an ephemeral lease and keeps it on
  only for a reuse-by-environment lease.
- **Kubernetes Job backend.** A Job-backed lease, or a lease the host marked as
  unable to run native file sync, disables native sync. The host narrows
  `nativeSyncIn` and `nativeSyncOut` to off and keeps the base64-over-exec
  fallback.

<a name="source-doc-plugins-sandbox-provider-capabilities--failure-behavior"></a>

#### Failure behavior

The host fails closed on two failure states. It never grants a capability from an
unknown state.

- **Config-resolution failure.** A provider whose config the host cannot resolve
  is untrusted. The host narrows `persistentProcessSessions` and
  `incrementalSessionOutput` to off instead of allowing either through an empty
  config.
- **Exact-plugin identity failure.** A retained lease pins the exact plugin that
  acquired it. When that plugin is absent, or when it no longer declares this
  provider key with the `sandbox_provider` kind, the host cannot establish the
  declaration. It resolves every effective capability to `false`, no matter what
  methods a stale worker still advertises. An omitted `sandboxCapabilities`
  object on a valid, identified plugin is a different state; the host defers to
  verified discovery for that case.

<a name="source-doc-plugins-sandbox-provider-capabilities--concurrency-capabilities-are-not-part-of-the-contract"></a>

#### Concurrency capabilities are not part of the contract

Earlier drafts listed two concurrency keys, `concurrentSyncAndExec` and
`concurrentSyncOperations`. The runtime never exposed a scheduling choice that
read either key, so a declaration had no effect. The host removed both keys. The
strict capability validator now rejects them as unknown keys. The host can
reintroduce a concurrency capability when a runtime path enforces it.

<a name="source-doc-plugins-sandbox-provider-capabilities--preserving-an-unexported-workspace"></a>

##### Preserving an unexported workspace

Native export recovery requires the separately discovered `environmentStopLease` RPC (`onEnvironmentStopLease`). It stops the exact allocation and preserves files regardless of its normal release policy. A failed or unconfirmed stop must throw and must never fall back to deletion. The host uses the recorded plugin ID and defers when that worker does not advertise the hook; a generic release method is insufficient evidence of stop-only support. Normal successful ephemeral release remains destructive after verified copyback.

Daytona stop-only preservation disables provider auto-delete and refreshes the provider record to confirm the disabled policy before stopping. An unavailable or unconfirmed policy leaves cleanup pending; it never falls back to stop or delete. The original ephemeral destroy policy applies only after exact accepted-result copyback and commitment.

A provider can refuse Stop while the allocation is in a provider error state. A stop-only hook may run one bounded provider recovery and then stop. When it cannot stop the allocation, it throws `PluginEnvironmentStopError` with a closed reason. The host treats `resource_unrecoverable` and `recovery_failed` as terminal: it escalates the pending cleanup at once and retries at its slowest interval. Deletion is never a fallback.
