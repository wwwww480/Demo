# Testing notes

- [Coordinator Inbox manual test](#source-doc-testing-coordinator-inbox-test-drive)
- [Manual test: mobile setup desktop nudge](#source-doc-testing-mobile-desktop-nudge-test-drive)
- [New-agent setup prerequisites](#source-doc-testing-new-agent-prerequisites)
- [Local Slack App/Cloud qualification](#source-doc-testing-slack-cloud-qualification)

<a name="source-doc-testing-coordinator-inbox-test-drive"></a>

## Coordinator Inbox manual test

来源 `doc/testing/coordinator-inbox-test-drive.md`

<a name="source-doc-testing-coordinator-inbox-test-drive--coordinator-inbox-manual-test"></a>

### Coordinator Inbox manual test

Open [Inbox Test Drive](http://127.0.0.1:3917/IBX/decisions). The local board user has one launch approval. Two synthetic agents have hit the same provider account’s five-hour limit on four tasks, three failed attempts per task. The fixture uses recorded provider outcomes. No model account is needed.

Open a terminal at the root of this checkout. Paste the function below, press Return, and keep that terminal open for the walkthrough. Run each `inbox_demo` command there, then switch back to the browser and refresh.

```sh
inbox_demo() {
  node --import ./server/node_modules/tsx/dist/loader.mjs server/scripts/inbox-test-drive.ts "$1"
}
```

| Step | Action | Expected result |
| --- | --- | --- |
| 1 | Run `inbox_demo reset` and reload **Needs you**. | One launch approval, sidebar badge **1**, and **Waiting · 1**. |
| 2 | Open **Waiting** and expand **View 4 tasks**. Follow a run log, then go back. | One usage-limit row, a retry time, four task links, agent names, and individual run links. **History** contains the twelve failed runs. |
| 3 | In **Needs you**, open the approval’s **⋯** menu and choose **Archive for me**. Reload. Open **View → Archived** and restore it from its menu. Archive it again and click **Undo** in the toast. | Archiving clears the badge and survives reload. Restore and Undo each bring back the pending approval. |
| 4 | On the approval, choose **⋯ → Snooze for me → Tomorrow morning**. | **Needs you** is empty, the badge clears, and **Waiting** contains the snoozed approval and the provider limit. |
| 5 | Open [Waiting](http://127.0.0.1:3917/IBX/decisions?folder=waiting). On the card with **View 4 tasks**, choose **⋯ → Archive for me**. Once the card disappears, run `inbox_demo repeat` in the terminal. Open [Archived](http://127.0.0.1:3917/IBX/decisions?view=archived) and click **View 5 tasks**. | **IBX-5 Summarize test results** appears in the archived group. The repeat failure leaves the group archived. Waiting shows the approval if you snoozed it in step 4. |
| 6 | Run `inbox_demo one-left`, open **Needs you**, and refresh. | The episode returns as **1 task needs a retry after the usage limit**. The badge is **1**. **Open task to retry** leads to IBX-4. |
| 7 | Run `inbox_demo all-recovered` and refresh **Needs you**. | The retry row clears automatically. The badge clears. In **History**, IBX-1 shows **Work resumed** because its retry succeeded. Opening IBX-1 shows **Todo** because the task is still open and no run is active. IBX-4 shows **Task completed** in History. |
| 8 | In **Waiting**, open the snoozed approval’s menu and choose **Restore now**. Go to **Needs you** and approve the launch plan. | The approval leaves the inbox, the badge clears, and the decision appears in **History**. |
| 9 | Run `inbox_demo reset` and refresh. | The original approval and four-task waiting group are ready for another pass. |

The fixture commands write synthetic outcomes directly into the isolated embedded database, so refresh after running one. Actions taken in the UI update the inbox immediately. Reset targets the fixture company in this checkout’s `tmp/inbox-drive` database and clears the local board user’s dismissals for that company.

<a name="source-doc-testing-coordinator-inbox-test-drive--test-retries-with-an-unknown-reset"></a>

#### Test retries with an unknown reset

These commands use a separate synthetic company. Refresh the page after each command.

1. Run `inbox_demo chains` and open [Retry Chain Test Drive → Waiting](http://127.0.0.1:3917/RCH/decisions?folder=waiting). Expand **3 tasks hit usage limits**. Each task has its own retry time and says **Reset time unknown**.
2. Archive **RCH-1** using its ellipsis menu. Run `inbox_demo chains-repeat`. Waiting still has two tasks. In **View → Archived**, RCH-1 now shows **4 attempts**.
3. Run `inbox_demo chains-exhausted`. Only RCH-1 appears in **Needs you**. The two other tasks remain in **Waiting**.
4. Run `inbox_demo chains-recovered`. RCH-2 leaves Waiting automatically. RCH-3 is the only waiting card. Run `inbox_demo chains` to reset this example.

<a name="source-doc-testing-coordinator-inbox-test-drive--restart-the-local-server"></a>

#### Restart the local server

From this checkout, with port 3917 free, run the following in a terminal and leave it open.

```sh
env -u DATABASE_URL -u DATABASE_MIGRATION_URL -u PAPERCLIP_CONFIG \
  PAPERCLIP_HOME="$PWD/tmp/inbox-drive" PAPERCLIP_INSTANCE_ID=default \
  PAPERCLIP_DISABLE_CWD_ENV_FILE=true PAPERCLIP_UI_DEV_MIDDLEWARE=true \
  PAPERCLIP_MIGRATION_AUTO_APPLY=true PAPERCLIP_OPEN_ON_LISTEN=false \
  PAPERCLIP_TELEMETRY_DISABLED=1 PAPERCLIP_DEPLOYMENT_MODE=local_trusted \
  HOST=127.0.0.1 PAPERCLIP_BIND=loopback HEARTBEAT_SCHEDULER_ENABLED=false PORT=3917 \
  pnpm --filter @paperclipai/server exec tsx watch src/index.ts
```

---

<a name="source-doc-testing-mobile-desktop-nudge-test-drive"></a>

## Manual test: mobile setup desktop nudge

来源 `doc/testing/mobile-desktop-nudge-test-drive.md`

<a name="source-doc-testing-mobile-desktop-nudge-test-drive--manual-test-mobile-setup-desktop-nudge"></a>

### Manual test: mobile setup desktop nudge

Use an isolated fixture or a fresh, authorized Cloud test workspace. The preview has no dependency on a live model for these checks. Do not use a real customer's invite or API credentials.

<a name="source-doc-testing-mobile-desktop-nudge-test-drive--mobile-to-desktop"></a>

#### Mobile to desktop

1. On a phone, open a fresh test invite (or use Chromium device emulation, 390 × 844, and open the preview's `/onboarding`). Complete the account/workspace entry if using an actual test tenant. Name the first agent and click **Next**.
2. On **Connect a model**, before selecting a provider, expect **Setup is easier on desktop**. The model tiles should still be available.
3. Open **Continue on desktop**. Check the instructions say to sign in with the same account and that setup choices may need to be re-entered. Use **Copy setup link** and confirm it copies the workspace’s HTTPS tenant hostname and `/onboarding`, with no query or fragment. Cloud prefers the canonical hostname from the workspace. Older tenants use the current HTTPS tenant hostname. If clipboard access is blocked, the link should be selected with a manual-copy message.
4. Open that link in a different desktop browser profile. Sign in with the same account if required. Check that onboarding opens for the same workspace and that the phone left no provisional agent. Desktop onboarding may ask for the agent name again and create its own setup draft.
5. Repeat with the phone's ordinary browser and an email app's in-app browser. This requires an actual configured Cloud test tenant to verify real invite/sign-in behavior; the fixture covers only the app entry point and shared tenant records.

<a name="source-doc-testing-mobile-desktop-nudge-test-drive--keep-going-on-mobile"></a>

#### Keep going on mobile

1. Start fresh in mobile emulation or a new mobile session. At **Connect a model**, click **Keep going here**.
2. The nudge disappears. The same model step and provider tiles remain; keyboard focus moves to the first tile. Select a provider and check the normal connection flow is available. Mobile users can also pick a model tile directly without using the banner.
3. On a wide desktop viewport or a self-hosted instance, no banner should appear.

---

<a name="source-doc-testing-new-agent-prerequisites"></a>

## New-agent setup prerequisites

来源 `doc/testing/new-agent-prerequisites.md`

<a name="source-doc-testing-new-agent-prerequisites--new-agent-setup-prerequisites"></a>

### New-agent setup prerequisites

Reviewed against the adapter builders, runtime probes, and provider documentation on 2026-09-08.

| Adapter | Setup connection/prerequisites | Model and effort in setup |
| --- | --- | --- |
| Claude Code / Codex | Existing subscription/API connection step | Searchable model; supported effort options |
| Paperclip Runner | The selected Codex, Claude ACPX, or OpenCode connection | Provider model; no generic effort setting |
| Cursor CLI | `CURSOR_API_KEY`, existing organization secret, or host `agent login` | Model; no generic effort (Cursor uses modes) |
| Cursor Cloud | Enter a new `CURSOR_API_KEY` and repository URL; optional starting branch/ref. The key is saved as a new organization secret; setup does not reuse existing keys. | Account-default model; no generic effort |
| Gemini CLI | `GEMINI_API_KEY`, existing organization secret, or supported host login | Model; no effort control |
| Kimi Code | Host login, or `KIMI_MODEL_API_KEY` plus `KIMI_MODEL_NAME`; optional protocol/base URL | Existing model alias for host login; API model name for API auth; no effort on default ACP lane |
| Grok Build | Host `grok login` | Model and reasoning effort |
| Hermes | Provider API key or existing host configuration | Model; keep optional CLI tuning in full configuration |
| Hermes Gateway | API base URL and `API_SERVER_KEY` | Model is controlled by the gateway; no effort control |
| OpenCode / Pi | Provider/model ID and optional provider key/organization secret | Model; Pi thinking levels; OpenCode-specific variants remain in full configuration |

<a name="source-doc-testing-new-agent-prerequisites--contracts-and-regression-coverage"></a>

#### Contracts and regression coverage

- Cursor Cloud sends `repoUrl` and `repoStartingRef`, matching its SDK adapter. It never sends the old, ignored `repository`/`branch` properties.
- New runtime keys are stored as distinct organization secrets when setup completes. They do not rotate existing keys. Existing Claude/Codex connection flows retain their user-specific credential behavior.
- A draft key goes only into the allowlisted `testCredentials` request field during testing. It does not pass through persistence normalization. Hermes Gateway's one-shot key maps to its top-level `apiKey` only after normalization.
- Failed tests and abandoned forms do not create secrets. A failed hire removes the newly created secret; cleanup errors remain visible.
- Kimi API mode omits `config.model`: passing `--model` would override the model synthesized from `KIMI_MODEL_*` variables.
- `ui/src/pages/NewAgent.test.tsx` covers field visibility, request payloads, secret reuse/storage, failure cleanup, and Kimi/Hermes mappings. `server/src/__tests__/agent-test-environment-routes.test.ts` verifies transient credential handling and rejects arbitrary environment variables.

UI and mocked contract tests do not prove a provider account can run a task. Successful live authentication requires the user's credential and, for Cursor Cloud, a repository connected to that Cursor account. The live invalid-key browser check verifies that a populated repository no longer produces the missing-repository diagnostic.

<a name="source-doc-testing-new-agent-prerequisites--provider-references"></a>

#### Provider references

- [Cursor Cloud API](https://prod.cursor.com/docs/cloud-agent/api/endpoints) and [source-control prerequisites](https://prod.cursor.com/docs/cloud-agent).
- [Kimi environment-defined models](https://www.kimi.com/code/docs/en/kimi-code-cli/configuration/env-vars.html).
- [Grok CLI sign-in](https://docs.x.ai/build/cli/reference).

---

<a name="source-doc-testing-slack-cloud-qualification"></a>

## Local Slack App/Cloud qualification

来源 `doc/testing/slack-cloud-qualification.md`

<a name="source-doc-testing-slack-cloud-qualification--local-slack-appcloud-qualification"></a>

### Local Slack App/Cloud qualification

This opt-in qualification uses the normal App owners, a companion Cloud checkout,
real PostgreSQL, and controlled Slack/Codex protocol boundaries. It does not call a
model or Slack, deploy a tenant, or prove Neon suspension. Ordinary tests skip this
one case unless the explicitly named fixture URL and owned state file are present.
The runner supplies the state file; do not construct a receipt or a trusted key set.

Use Node 24 for App, Node 22 for Cloud, and Python 3.9 or newer. Install and build
both checkouts through their normal repository commands first. In the companion
Cloud checkout, `npm run build:test` must emit its own current source. App needs its
normal workspace prerequisites and server typecheck (`pnpm --filter
@paperclipai/server typecheck`). The runtime helper does not install dependencies,
compile a substitute program, copy another checkout's output, or start PostgreSQL.

Create one fresh, caller-owned App/Cloud test database pair on the same loopback
PostgreSQL cluster. The names must be `sleep2_slack_form_<name>_app_test` and
`sleep2_slack_form_<name>_cloud_test`. Provide the matching `/postgres` admin URL.
The URLs must use `postgres://`, an explicit port, and test-only credentials. Never
point the helper at a production database. Normal migration owners apply the full
retained executable migration history; this helper neither substitutes a schema
nor drops databases.

Run from the App checkout with these environment variables set:

```sh
export PAPERCLIP_CLOUD_REPO_ROOT=/path/to/owned/cloud-checkout
export PAPERCLIP_SLACK_NODE24=/path/to/node24/bin/node
export PAPERCLIP_SLACK_NODE22=/path/to/node22/bin/node
export PAPERCLIP_SLACK_TEST_DATABASE_URL=postgres://paperclip@127.0.0.1:55448/sleep2_slack_form_local_app_test
export SLACK_EVENT_TEST_DATABASE_URL=postgres://paperclip@127.0.0.1:55448/sleep2_slack_form_local_cloud_test
export PAPERCLIP_TEST_POSTGRES_ADMIN_URL=postgres://paperclip@127.0.0.1:55448/postgres
python3 server/src/__tests__/helpers/slack-cloud/run-enabled-quiet.py /path/to/fresh-output-directory
```

The runner starts the actual Cloud owner host and exactly one whole normal Vitest
case. The controlled CLI uses only the minted current-run token to check out its
admitted task, post its attributed reply, and complete the task through ordinary
APIs. Its canonical CLI final message lets normal presentation reuse that comment.
The controlled Slack endpoint must receive the exact useful text and provider ID;
a database publication or synthetic receipt cannot replace that observation.

Each phase keeps the endpoint and connection enabled. After normal work settles,
the case waits for actual used App-worker PostgreSQL sockets to close with the
normal 60-second idle default, inside the existing 95-second settlement budget.
An already-required useful/query call proves the PG write counter is live. It
samples scalar counters immediately before and after the original 30-second window,
with the end sample taken before later inspection queries. The window requires
zero PG writes, connect attempts/connections/closes, live/peak PG sockets, outbound
requests and non-PG connection attempts. It then admits fresh signed work plus its
duplicate, requires a second distinct useful result, and repeats the same window.
No query text, wire payload, token, or private key is recorded by the counters.

The plaintext same-worker hooks do not establish a cross-process or OS-wide socket
census. Missing Vitest-worker EXIT evidence is reported explicitly, even when its
final PG counters and sampled process-group absence are known. Real detached useful
helpers and version probes require their own entry and EXIT 0 evidence. The runner
joins owned groups and closes the normal Cloud/App owners before returning. It
retains failed evidence and does not mark a failed attempt green after a retry.

Keep the output directory private: it contains diagnostic logs and source/owner
identity receipts. State containing synthetic fixture credentials stays in a
mode-0700 temporary root and is not copied into the report. A caller may inspect
and remove successful fixture databases only after all owners close. This test
does not qualify managed JWKS distribution/rotation, Photon, Discord, Cloud's own
PostgreSQL quiet, deployed sleep, or physical suspension.
