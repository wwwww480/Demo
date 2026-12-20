# Upstream provider reference

本页保留上游快照的资料。Demo 当前只提供 Claude 与 Codex 的独立代理入口。

- [Hermes Gateway Onboarding](#source-doc-hermes-gateway-onboarding)
- [Hermes Gateway Smoke](#source-doc-hermes-gateway-smoke)
- [OPENCLAW_ONBOARDING](#source-doc-openclaw-onboarding)
- [Adapter model audit: September 22, 2026](#source-doc-adapter-model-audit-2026-09-22)
- [Adapter model and harness audit: October 2, 2026](#source-doc-adapter-model-audit-2026-10-02)
- [Adapter model and harness audit: October 23, 2026](#source-doc-adapter-model-audit-2026-10-23)
- [Adapter model and harness audit: November 18, 2026](#source-doc-adapter-model-audit-2026-11-18)
- [Adapter model audit: November 22, 2026](#source-doc-adapter-model-audit-2026-11-22)
- [Adapter model audit: December 13, 2026](#source-doc-adapter-model-audit-2026-12-13)
- [OpenAI Dot runner prototype](#source-doc-dot-runner-prototype)
- [Grok Bot agents (experimental)](#source-doc-grok-bot-agent)
- [Grok Build native runner](#source-doc-grok-native-runner)
- [Personal Muse receiver](#source-doc-muse-personal-agent)
- [OpenAI Dot with Paperclip Runner](#source-doc-openai-dot-runner)
- [OpenCode launch artifacts and cold recovery](#source-doc-opencode-cold-recovery)
- [antigravity](#source-docs-adapters-antigravity)
- [gemini-local](#source-docs-adapters-gemini-local)
- [kimi-local](#source-docs-adapters-kimi-local)
- [@paperclipai/adapter-cursor-local](#source-packages-adapters-cursor-local-changelog)
- [Device-login sample fixture](#source-packages-adapters-grok-local-src-server-fixtures-readme)
- [Hermes Gateway Adapter Compatibility Shim](#source-packages-adapters-hermes-gateway-readme)
- [Paperclip Adapters for Hermes Agent](#source-packages-adapters-hermes-readme)
- [Paperclip Task Bridge](#source-packages-adapters-hermes-skills-paperclip-task-bridge-skill)
- [@paperclipai/adapter-openclaw-gateway](#source-packages-adapters-openclaw-gateway-changelog)
- [OpenClaw Gateway Adapter](#source-packages-adapters-openclaw-gateway-readme)
- [OpenClaw Gateway Onboarding and Test Plan](#source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan)
- [@paperclipai/adapter-opencode-local](#source-packages-adapters-opencode-local-changelog)
- [OpenCode local adapter](#source-packages-adapters-opencode-local-readme)
- [@paperclipai/adapter-pi-local](#source-packages-adapters-pi-local-changelog)

<a name="source-doc-hermes-gateway-onboarding"></a>

## Hermes Gateway Onboarding

来源 `doc/HERMES_GATEWAY_ONBOARDING.md`

<a name="source-doc-hermes-gateway-onboarding--hermes-gateway-onboarding"></a>

### Hermes Gateway Onboarding

Use this guide when a Hermes runtime should join Paperclip as an external
`hermes_gateway` employee. This mirrors the OpenClaw gateway invite path, but
Hermes uses the generic agent invite/onboarding flow instead of the
OpenClaw-specific invite prompt endpoint.

<a name="source-doc-hermes-gateway-onboarding--choose-the-adapter"></a>

#### Choose The Adapter

Paperclip ships both Hermes adapters as built-ins:

- `hermes_local` runs the local `hermes` CLI as a child process on the
  Paperclip host.
- `hermes_gateway` calls an already-running Hermes API server over HTTP/SSE.

No Adapter manager installation is required for normal use. Adapter manager is
only needed when you intentionally install an external
`@paperclipai/hermes-paperclip-adapter` package to override or shadow a built-in
adapter while developing the Hermes package. If the external override is paused
or removed, Paperclip restores the built-in `hermes_local` / `hermes_gateway`
adapter.

<a name="source-doc-hermes-gateway-onboarding--required-credentials"></a>

#### Required Credentials

Keep these credentials distinct:

- Hermes inference provider key: set at least one provider key for Hermes, such
  as `OPENROUTER_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`,
  `GEMINI_API_KEY`, `GOOGLE_API_KEY`, or `MISTRAL_API_KEY`.
- Hermes gateway key: set `API_SERVER_KEY` before starting Hermes. Paperclip
  stores the same value as `agentDefaultsPayload.apiKey` so it can call Hermes.
- Paperclip agent key: created after the board approves the join request and
  claimed once by the Hermes agent. Hermes uses this key as
  `PAPERCLIP_API_KEY` when it calls Paperclip.

Do not reuse the Hermes gateway key as the Paperclip agent key. The Hermes
gateway key authenticates Paperclip-to-Hermes traffic; the claimed Paperclip key
authenticates Hermes-to-Paperclip traffic.

<a name="source-doc-hermes-gateway-onboarding--start-hermes-gateway"></a>

#### Start Hermes Gateway

Install and configure Hermes first:

```sh
pip install hermes-agent
export OPENROUTER_API_KEY='<provider-key>'
export API_SERVER_KEY='<random-gateway-key>'
API_SERVER_ENABLED=true hermes gateway run --replace --accept-hooks
```

The default Hermes API server port is `8642`. For local loopback testing,
Paperclip can usually store `http://127.0.0.1:8642` as the gateway URL. For
Docker, LAN, tailnet, or reverse-proxy setups, use a URL reachable by the
Paperclip server process.

If a run reports a loopback connection refusal, check the listener from the
Paperclip server's host or container. Its loopback address does not refer to
your browser's machine or an agent sandbox. `hermes_gateway` does not start
Hermes: start the API server at the configured address, or set `apiBaseUrl`
to its reachable address. Choose `hermes_local` when Paperclip should launch
the Hermes CLI itself. Connection guidance does not prove whether a remote
run was accepted before a redirect failed; the task remains failed and the
normal failure reporting and retry rules still apply.

Plain HTTP is accepted for loopback. Non-loopback HTTP is denied by default in
the join flow; use HTTPS for real remote gateways. For private local
development only, the join payload can set
`dangerouslyAllowInsecureRemoteHttp: true`, and the smoke scripts expose the
same escape hatch as `HERMES_GATEWAY_ALLOW_INSECURE_HTTP=1`.

<a name="source-doc-hermes-gateway-onboarding--multiple-hermes-profiles"></a>

#### Multiple Hermes Profiles

Run one gateway for all profiles. Do not start one gateway per profile.

Enable `gateway.multiplex_profiles` in the Hermes gateway config. The default
profile then owns the shared API listener. The gateway serves each other
profile under a `/p/<profile>/` URL prefix. For example:
`GET /p/<profile>/v1/models` and `POST /p/<profile>/v1/runs`.

Create one Paperclip agent for each Hermes profile. Set `apiBaseUrl` to
`http://<hermes-host>:8642/p/<profile>`. The adapter keeps the path of the base
URL. It appends `/v1/runs...` to that path. The profile prefix therefore stays
in every request.

Use the `API_SERVER_KEY` of that gateway in each agent. The shared listener
validates every request against the key that it started with.

A dashboard URL on port `9119` rewrites only the root and `/chat` paths to
`/api`; a `/p/<profile>` prefix passes through unchanged. When a request
needs the profile prefix, use the API-server port (`8642` by default).

A request with a prefix that names an unknown profile returns `404`. A request
without a prefix runs as the default profile.

<a name="source-doc-hermes-gateway-onboarding--invite-from-paperclip"></a>

#### Invite From Paperclip

In the board UI:

1. Open the target company.
2. Use the add-agent button in the agent sidebar.
3. Generate an agent onboarding prompt/invite.
4. Give the generated onboarding text to the Hermes runtime.

The UI prompt points Hermes at the same machine-readable onboarding endpoints:

- `GET /api/invites/:token`
- `GET /api/invites/:token/onboarding`
- `GET /api/invites/:token/onboarding.txt`
- `GET /api/skills/index`
- `GET /api/skills/paperclip`

For CLI-driven setup, create and inspect the invite directly:

```sh
npx paperclipai invite create --company-id <company-id> --payload-json '{"requestType":"agent"}'
npx paperclipai invite show <token>
npx paperclipai invite onboarding:text <token>
```

Hermes should submit a join request with `requestType: "agent"` and
`adapterType: "hermes_gateway"`:

```json
{
  "requestType": "agent",
  "agentName": "Hermes Gateway Engineer",
  "adapterType": "hermes_gateway",
  "capabilities": "Hermes gateway agent with code, browser, web, and file tools.",
  "agentDefaultsPayload": {
    "apiBaseUrl": "http://127.0.0.1:8642",
    "apiKey": "<same-value-as-API_SERVER_KEY>",
    "paperclipApiUrl": "http://127.0.0.1:3100",
    "sessionKeyStrategy": "issue"
  }
}
```

Important URL roles:

- `agentDefaultsPayload.apiBaseUrl` is the Hermes gateway URL that Paperclip
  calls.
- `agentDefaultsPayload.paperclipApiUrl` is the Paperclip base URL that Hermes
  can call after approval and key claim.
- `PAPERCLIP_API_URL` / `PAPERCLIP_API_KEY` are injected runtime values for
  Hermes-originated Paperclip API calls after the agent is approved.

<a name="source-doc-hermes-gateway-onboarding--approve-and-claim"></a>

#### Approve And Claim

After Hermes submits the join request:

1. In Paperclip, review the pending agent join request.
2. Approve it from the board UI, or use:

   ```sh
   npx paperclipai join list --company-id <company-id> --status pending_approval
   npx paperclipai join approve <request-id> --company-id <company-id>
   ```

3. Hermes claims the one-time agent API key:

   ```sh
   npx paperclipai join claim-key <request-id> --claim-secret <secret>
   ```

4. Store the claimed Paperclip key in Hermes runtime state or secrets. The claim
   secret and claimed key are sensitive and should not be pasted into issue
   comments, logs, or prompt text.

Once the key is claimed, create an issue assigned to the new Hermes gateway
agent and wake it through the normal Paperclip heartbeat path.

<a name="source-doc-hermes-gateway-onboarding--local-fresh-state-smoke"></a>

#### Local Fresh-State Smoke

For a fresh Docker-backed Hermes gateway and end-to-end Paperclip join/run
verification, use:

```sh
PAPERCLIP_API_URL=http://127.0.0.1:3100 \
PAPERCLIP_AUTH_HEADER='Bearer <board-token>' \
pnpm smoke:hermes-gateway-e2e
```

The E2E smoke:

- builds a fresh Hermes gateway container
- seeds a minimal non-secret Hermes model config
- passes provider keys from the host environment without printing them
- verifies Hermes `/health`, `/v1/capabilities`, `/v1/runs`, SSE, and stop
- creates and approves a Paperclip agent-only invite
- joins as `hermes_gateway`
- wakes the agent on a smoke issue
- removes Paperclip and Docker test state on success

If a Hermes gateway is already running and you only need to validate the invite
and stored adapter config, use the join-only helper:

```sh
API_SERVER_ENABLED=true API_SERVER_KEY='<gateway-key>' hermes gateway run --replace --accept-hooks

PAPERCLIP_API_URL=http://127.0.0.1:3100 \
PAPERCLIP_AUTH_HEADER='Bearer <board-token>' \
HERMES_GATEWAY_API_BASE_URL=http://127.0.0.1:8642 \
HERMES_GATEWAY_API_KEY='<gateway-key>' \
pnpm smoke:hermes-gateway-join
```

See [HERMES_GATEWAY_SMOKE.md](#source-doc-hermes-gateway-smoke) for Docker Desktop,
Linux, same-network Docker, LAN/private-network, and reverse-proxy/TLS examples.

<a name="source-doc-hermes-gateway-onboarding--install-entry-points"></a>

#### Install Entry Points

Use these entry points depending on who is driving setup:

- Board UI: add-agent button in the agent sidebar, then generate the agent
  onboarding prompt.
- Invite API: `GET /api/invites/:token/onboarding.txt` for the generated
  llm.txt-style setup instructions.
- CLI invite flow: `npx paperclipai invite create`, `invite show`,
  `invite onboarding:text`, `join approve`, and `join claim-key`.
- Smoke helpers: `pnpm smoke:hermes-gateway-e2e` for fresh-state Docker
  verification and `pnpm smoke:hermes-gateway-join` for an already-running
  gateway.
- Adapter development override: Adapter manager can install
  `@paperclipai/hermes-paperclip-adapter` as an external override, but normal
  operators should use the built-in `hermes_local` and `hermes_gateway`
  adapters.

---

<a name="source-doc-hermes-gateway-smoke"></a>

## Hermes Gateway Smoke

来源 `doc/HERMES_GATEWAY_SMOKE.md`

<a name="source-doc-hermes-gateway-smoke--hermes-gateway-smoke"></a>

### Hermes Gateway Smoke

This smoke validates the built-in `hermes_gateway` adapter against a fresh
Hermes gateway. Keep real Hermes execution manual/local: the CI-safe checks only
lint shell syntax and focused helper behavior.

For the operator-facing install and invite flow, see
[HERMES_GATEWAY_ONBOARDING.md](#source-doc-hermes-gateway-onboarding). This smoke guide
focuses on verification commands and network modes.

<a name="source-doc-hermes-gateway-smoke--ci-safe-validation"></a>

#### CI-safe validation

Run these from the repo root:

```sh
bash -n scripts/smoke/hermes-gateway-join.sh scripts/smoke/hermes-gateway-e2e.sh
pnpm test:hermes-gateway-smoke
```

`pnpm test:hermes-gateway-smoke` does not start Docker, Hermes, or Paperclip. It
checks script help output, shell syntax, redaction helpers, URL slash handling,
and the non-loopback HTTP guard.

<a name="source-doc-hermes-gateway-smoke--secrets-and-cleanup"></a>

#### Secrets and cleanup

- Set the Hermes gateway key with `HERMES_GATEWAY_API_KEY` or `API_SERVER_KEY`.
  The scripts print only `sha256=<prefix>` and length for secret identifiers.
- Set at least one Hermes inference provider key on the host before running the
  Docker E2E smoke. The script passes through set values for
  `OPENROUTER_API_KEY`, `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`, `GEMINI_API_KEY`,
  `GOOGLE_API_KEY`, and `MISTRAL_API_KEY`, and logs only the provider env var
  names.
- To pin the fresh Hermes container to a known non-secret model config, set
  `HERMES_SMOKE_MODEL_PROVIDER`, `HERMES_SMOKE_MODEL_DEFAULT`, and optionally
  `HERMES_SMOKE_MODEL_BASE_URL`. For example, OpenRouter GLM:

  ```sh
  HERMES_SMOKE_MODEL_PROVIDER=openrouter \
  HERMES_SMOKE_MODEL_DEFAULT=z-ai/glm-5.2 \
  HERMES_SMOKE_MODEL_BASE_URL=https://openrouter.ai/api/v1 \
  pnpm smoke:hermes-gateway-e2e
  ```

  This writes only `model`, `providers: {}`, and
  `command_allowlist: [execute_code]` into the temporary Hermes home. Provider
  keys still come from environment variables and are redacted from diagnostics.
- The E2E helper always seeds `command_allowlist: [execute_code]` in the fresh
  Hermes config so non-interactive gateway/API runs do not wait for a manual
  execute-code approval prompt. Do not copy a host `~/.hermes` directory into
  the container to solve approval or provider setup.
- Board/operator auth is required through `PAPERCLIP_AUTH_HEADER`,
  `PAPERCLIP_COOKIE`, or a board-capable `PAPERCLIP_API_KEY`.
- Diagnostic files are redacted before they are written, except the join output
  file intentionally contains the claimed Paperclip agent key and is written
  `chmod 600`.
- Successful runs remove the smoke issue, smoke agent, join request, Docker
  container, and per-run local state.
- Set `HERMES_SMOKE_KEEP=1` to preserve diagnostics, state, and the container.
  Failed runs automatically preserve them and print the retained paths.

<a name="source-doc-hermes-gateway-smoke--url-model"></a>

#### URL model

The smoke has three URLs because different processes need different routes:

- `PAPERCLIP_API_URL`: Paperclip URL used by the operator shell.
- `PAPERCLIP_API_URL_FOR_HERMES`: Paperclip URL used from inside the Hermes
  container or remote Hermes host.
- `HERMES_GATEWAY_API_BASE_URL`: Hermes gateway URL stored on the Paperclip
  adapter, reachable by the Paperclip server.
- `HERMES_GATEWAY_PROBE_URL`: Hermes gateway URL used by the operator shell for
  direct `/health`, `/v1/capabilities`, `/v1/runs`, and SSE checks.

Loopback HTTP gateway URLs are allowed. Non-loopback HTTP gateway URLs require
`HERMES_GATEWAY_ALLOW_INSECURE_HTTP=1` and should only be used on local/private
development networks. Use HTTPS for real remote gateways.

<a name="source-doc-hermes-gateway-smoke--docker-desktop-or-linux-host-paperclip"></a>

#### Docker Desktop or Linux host Paperclip

Use this when Paperclip runs on the host at `127.0.0.1:3100` and Docker can
reach the host through `host.docker.internal`.

```sh
PAPERCLIP_API_URL=http://127.0.0.1:3100 \
PAPERCLIP_AUTH_HEADER='Bearer <board-token>' \
pnpm smoke:hermes-gateway-e2e
```

Linux uses `--add-host=host.docker.internal:host-gateway` by default through
`HERMES_DOCKER_ADD_HOST=1`. If your Docker setup already provides
`host.docker.internal`, the same command works.

<a name="source-doc-hermes-gateway-smoke--same-docker-network-as-paperclip"></a>

#### Same Docker network as Paperclip

Use this when Paperclip is a container on a Docker network and the Hermes smoke
container should be reachable by container DNS. The operator shell still probes
the host-published loopback port.

```sh
PAPERCLIP_API_URL=http://127.0.0.1:3100 \
PAPERCLIP_AUTH_HEADER='Bearer <board-token>' \
HERMES_CONTAINER_NAME=paperclip-hermes-gateway-smoke \
HERMES_SMOKE_NETWORK=paperclip_default \
HERMES_DOCKER_ADD_HOST=0 \
HERMES_GATEWAY_API_BASE_URL=http://paperclip-hermes-gateway-smoke:8642 \
HERMES_GATEWAY_PROBE_URL=http://127.0.0.1:8642 \
PAPERCLIP_API_URL_FOR_HERMES=http://paperclip:3100 \
HERMES_GATEWAY_ALLOW_INSECURE_HTTP=1 \
pnpm smoke:hermes-gateway-e2e
```

Change `paperclip_default` and `paperclip` to your Compose network and service
name. The unsafe HTTP flag is required because Paperclip stores a non-loopback
`http://` gateway URL for private Docker DNS.

<a name="source-doc-hermes-gateway-smoke--lan-or-private-network-paperclip"></a>

#### LAN or private-network Paperclip

Use this when Paperclip is exposed on a private IP or tailnet address and the
Hermes container can reach that address.

```sh
PAPERCLIP_API_URL=http://192.168.1.20:3100 \
PAPERCLIP_AUTH_HEADER='Bearer <board-token>' \
PAPERCLIP_API_URL_FOR_HERMES=http://192.168.1.20:3100 \
HERMES_GATEWAY_API_BASE_URL=http://192.168.1.20:8642 \
HERMES_GATEWAY_PROBE_URL=http://127.0.0.1:8642 \
HERMES_GATEWAY_ALLOW_INSECURE_HTTP=1 \
pnpm smoke:hermes-gateway-e2e
```

Only use this on a trusted private network. For anything beyond local/private
development, put the Hermes gateway behind TLS and use the reverse-proxy mode.

<a name="source-doc-hermes-gateway-smoke--reverse-proxy--tls"></a>

#### Reverse proxy / TLS

Use this when Paperclip should talk to Hermes through a TLS hostname. The smoke
container still publishes a local port, and your reverse proxy forwards the TLS
hostname to that port.

```sh
PAPERCLIP_API_URL=https://paperclip.example.com \
PAPERCLIP_AUTH_HEADER='Bearer <board-token>' \
PAPERCLIP_API_URL_FOR_HERMES=https://paperclip.example.com \
HERMES_GATEWAY_API_BASE_URL=https://hermes-gateway.example.com \
HERMES_GATEWAY_PROBE_URL=http://127.0.0.1:8642 \
pnpm smoke:hermes-gateway-e2e
```

No unsafe HTTP escape hatch is needed because the adapter URL is HTTPS.

<a name="source-doc-hermes-gateway-smoke--join-only-validation"></a>

#### Join-only validation

If a Hermes gateway is already running, use the join helper without building or
starting a Docker container:

```sh
API_SERVER_ENABLED=true API_SERVER_KEY='<gateway-key>' hermes gateway run --replace --accept-hooks

PAPERCLIP_API_URL=http://127.0.0.1:3100 \
PAPERCLIP_AUTH_HEADER='Bearer <board-token>' \
HERMES_GATEWAY_API_BASE_URL=http://127.0.0.1:8642 \
HERMES_GATEWAY_API_KEY='<gateway-key>' \
pnpm smoke:hermes-gateway-join
```

For non-loopback private HTTP join-only runs, set
`HERMES_GATEWAY_ALLOW_INSECURE_HTTP=1`. For Docker DNS or reverse-proxy setups,
set `HERMES_GATEWAY_PROBE_URL` to the URL reachable from the operator shell and
`HERMES_GATEWAY_API_BASE_URL` to the URL Paperclip should store on the adapter.

---

<a name="source-doc-openclaw-onboarding"></a>

## OPENCLAW_ONBOARDING

来源 `doc/OPENCLAW_ONBOARDING.md`

Use this exact checklist.

1. Start Paperclip in auth mode.
```bash
cd <paperclip-repo-root>
pnpm dev --bind lan
```
Then verify:
```bash
curl -sS http://127.0.0.1:3100/api/health | jq
```

2. Start a clean/stock OpenClaw Docker.
```bash
OPENCLAW_RESET_STATE=1 OPENCLAW_BUILD=1 ./scripts/smoke/openclaw-docker-ui.sh
```
Open the printed `Dashboard URL` (includes `#token=...`) in your browser.

3. Find your company id.
```bash
npx paperclipai company list --json
```

4. Use the OpenClaw invite prompt flow.
- The Invites tab only creates human invites, and `openclaw_gateway` is not listed in the new-agent picker. Create the OpenClaw invite from the CLI:
```bash
npx paperclipai openclaw invite-prompt --company-id <company-id> --payload-json '{}' --json
```
- The same invite is available as `POST /api/companies/{companyId}/openclaw/invite-prompt` with body `{}`.
- Open the returned `onboardingTextUrl` and copy the text, or copy `inviteMessage` when it is set.
- Paste it into OpenClaw main chat as one message.
- If it stalls, send one follow-up: `How is onboarding going? Continue setup now.`

Security/control note:
- The OpenClaw invite prompt is created from a controlled endpoint:
  - `POST /api/companies/{companyId}/openclaw/invite-prompt`
  - board users with invite permission can call it
  - agent callers are limited to the company CEO agent

5. Approve the join request in Paperclip UI, then confirm the OpenClaw agent appears in CLA agents.

6. Gateway preflight (required before task tests).
- Confirm the created agent uses `openclaw_gateway` (not `openclaw`).
- Confirm gateway URL is `ws://...` or `wss://...`.
- Confirm gateway token is non-trivial (not empty / not 1-char placeholder).
- The OpenClaw Gateway adapter UI should not expose `disableDeviceAuth` for normal onboarding.
- Confirm pairing mode is explicit:
  - required default: device auth enabled (`adapterConfig.disableDeviceAuth` false/absent) with persisted `adapterConfig.devicePrivateKeyPem`
  - do not rely on `disableDeviceAuth` for normal onboarding
- If you can run API checks with board auth:
```bash
AGENT_ID="<newly-created-agent-id>"
curl -sS -H "Cookie: $PAPERCLIP_COOKIE" "http://127.0.0.1:3100/api/agents/$AGENT_ID" | jq '{adapterType,adapterConfig:{url:.adapterConfig.url,tokenLen:(.adapterConfig.headers["x-openclaw-token"] // .adapterConfig.headers["x-openclaw-auth"] // "" | length),disableDeviceAuth:(.adapterConfig.disableDeviceAuth // false),hasDeviceKey:(.adapterConfig.devicePrivateKeyPem // "" | length > 0)}}'
```
- Expected: `adapterType=openclaw_gateway`, `tokenLen >= 16`, `hasDeviceKey=true`, and `disableDeviceAuth=false`.

Pairing handshake note:
- Clean run expectation: first task should succeed without manual pairing commands.
- The adapter attempts one automatic pairing approval + retry on first `pairing required` (when shared gateway auth token/password is valid).
- If auto-pair cannot complete (for example token mismatch or no pending request), the first gateway run may still return `pairing required`.
- This is a separate approval from Paperclip invite approval. You must approve the pending device in OpenClaw itself.
- Approve it in OpenClaw, then retry the task.
- For local docker smoke, you can approve from host:
```bash
docker exec openclaw-docker-openclaw-gateway-1 sh -lc 'openclaw devices approve --latest --json --url "ws://127.0.0.1:18789" --token "$(node -p \"require(process.env.HOME+\\\"/.openclaw/openclaw.json\\\").gateway.auth.token\")"'
```
- You can inspect pending vs paired devices:
```bash
docker exec openclaw-docker-openclaw-gateway-1 sh -lc 'TOK="$(node -e \"const fs=require(\\\"fs\\\");const c=JSON.parse(fs.readFileSync(\\\"/home/node/.openclaw/openclaw.json\\\",\\\"utf8\\\"));process.stdout.write(c.gateway?.auth?.token||\\\"\\\");\")\"; openclaw devices list --json --url \"ws://127.0.0.1:18789\" --token \"$TOK\"'
```

7. Case A (manual issue test).
- Create an issue assigned to the OpenClaw agent.
- Put instructions: “post comment `OPENCLAW_CASE_A_OK_<timestamp>` and mark done.”
- Verify in UI: issue status becomes `done` and comment exists.

8. Case B (message tool test).
- Create another issue assigned to OpenClaw.
- Instructions: “send `OPENCLAW_CASE_B_OK_<timestamp>` to main webchat via message tool, then comment same marker on issue, then mark done.”
- Verify both:
  - marker comment on issue
  - marker text appears in OpenClaw main chat

9. Case C (new session memory/skills test).
- In OpenClaw, start `/new` session.
- Ask it to create a new CLA issue in Paperclip with unique title `OPENCLAW_CASE_C_CREATED_<timestamp>`.
- Verify in Paperclip UI that new issue exists.

10. Watch logs during test (optional but helpful):
```bash
docker compose -f /tmp/openclaw-docker/docker-compose.yml -f /tmp/openclaw-docker/.paperclip-openclaw.override.yml logs -f openclaw-gateway
```

11. Expected pass criteria.
- Preflight: `openclaw_gateway` + non-placeholder token (`tokenLen >= 16`).
- Pairing mode: stable `devicePrivateKeyPem` configured with device auth enabled (default path).
- Case A: `done` + marker comment.
- Case B: `done` + marker comment + main-chat message visible.
- Case C: original task done and new issue created from `/new` session.

If you want, I can also give you a single “observer mode” command that runs the stock smoke harness while you watch the same steps live in UI.

---

<a name="source-doc-adapter-model-audit-2026-09-22"></a>

## Adapter model audit: September 22, 2026

来源 `doc/adapter-model-audit-2026-09-22.md`

<a name="source-doc-adapter-model-audit-2026-09-22--adapter-model-audit-september-22-2026"></a>

### Adapter model audit: September 22, 2026

This audit covers model selection in the existing coding-agent adapters. Catalog
entries identify models; provider accounts and installed CLIs determine access.
No agent defaults or saved model selections are migrated.

| Adapter | Changes from the audit |
| --- | --- |
| Claude Code | Add Opus 5.5 and require CLI 2.1.280. Fable 5.1, Fable 5, Sonnet 5, and Mythos 5 were already listed. Expose the documented model-specific effort levels in creation and editing. |
| Claude on Bedrock | Add Opus 5.5, Opus 5, Sonnet 5, Opus 4.7, and Sonnet 4.6. Correct the obsolete `-v1` suffix on Opus 4.8 and Fable 5. Apply the Opus 5.5 version check to Bedrock IDs too. |
| Codex and the Codex runner catalog | Add GPT-6 Sol and Luna, including Fast mode. Astra was already listed. Expose efforts through Ultra for Astra, Sol, and GPT-5.6 Sol/Terra; cap both Luna generations at Max. |
| Grok Build | Add Grok 4.7, 4.6, and 4.5. Offer Extra High for 4.7/4.6. Save edited effort as `reasoningEffort`, which the runtime consumes. Keep `grok-build` as the sentinel that lets the CLI choose its default. |
| Gemini CLI | Add Flash 3.8, 3.7, 3.6, 3.5, Flash Lite 3.5/3.1, and 3 Flash Preview. Remove the retired Gemini 2.0 choices. Keep Auto and the existing 3.1 Pro and 2.5 choices. |
| Cursor | Add the current documented fallback IDs for Composer 2.5, Opus 5.5, Fable 5.1, Sonnet 5, GPT-5.6 Sol/Terra/Luna, Gemini 3.8 Flash, Muse Spark 1.3, and Grok 4.7/4.6/4.5. Runtime model discovery remains available. |
| OpenCode | Refresh the static fallback used by remote environments with GPT-6 and GPT-5.6 families, current Claude models, Gemini 3.8 Flash, and Grok 4.7. |
| Kimi Code | Add K3 256K. Relabel `kimi-for-coding` as K2.8 Preview, which replaced K2.7 under the same ID. Forward CLI effort for K2.8 Preview and both K3 variants. |

<a name="source-doc-adapter-model-audit-2026-09-22--sources-and-verification"></a>

#### Sources and verification

- [Claude Code model configuration](https://code.claude.com/docs/en/model-config)
  documents the Opus 5.5 CLI requirement and supported efforts.
  [Opus 5.5 specifications](https://platform.claude.com/docs/en/models/opus-5-5/overview)
  and [model ID conventions](https://platform.claude.com/docs/en/about-claude/models/model-ids-and-versions)
  supply direct and Bedrock IDs. Bedrock entries use the catalog's existing US
  inference-profile convention; regional availability remains account-dependent.
- [OpenAI's Codex model guide](https://learn.chatgpt.com/docs/models) lists GPT-6
  Sol and Luna. The installed Codex model metadata independently lists Astra,
  Sol, Luna, and all three GPT-5.6 variants with the effort sets used here.
  [GPT-6 Luna specifications](https://developers.openai.com/api/docs/models/gpt-6-luna)
  also document Fast pricing. Codex's Ultra setting is a CLI capability; it is
  not inferred from the API's effort enum.
- [Grok 4.7](https://docs.x.ai/developers/grok-4-7) and
  [Grok 4.6](https://docs.x.ai/developers/models/grok-4.6) document their IDs and
  four effort levels. The installed `grok models` command had no authenticated
  account and returned only its default sentinel. No inference was run.
- [Google's model catalog](https://ai.google.dev/gemini-api/docs/models) supplies
  the new Gemini IDs. [The retirement schedule](https://ai.google.dev/gemini-api/docs/deprecations)
  records Gemini 2.0 shutdown on June 1, 2026. Gemini 2.5 remains available to
  existing users. [Gemini CLI model selection](https://geminicli.com/docs/cli/model/)
  accepts an explicit model; login method and entitlement determine availability.
- [Cursor's catalog](https://cursor.com/docs/models-and-pricing) links each
  model's exact ID. `cursor-agent --list-models` returned no models for the local
  account, so the additions use documented IDs rather than guessed variant
  suffixes. Account-specific Fast/thinking variants remain discoverable.
- [Kimi's model configuration](https://www.kimi.com/code/docs/en/kimi-code/models.html)
  documents all four current IDs, K2.8's in-place alias upgrade, and effort
  support. Kimi effort remains limited to the existing explicit CLI engine;
  the default ACP engine's effort mapping is outside this catalog update.

<a name="source-doc-adapter-model-audit-2026-09-22--other-adapters-and-restricted-models"></a>

#### Other adapters and restricted models

OpenCode discovers local models, but remote environment routes use its static
fallback catalog. All twelve added provider-qualified IDs were also present in
the installed OpenCode registry. [OpenCode model configuration](https://opencode.ai/docs/models/)
documents its `provider/model` format and provider registry.

Pi already discovers models from its runtime or provider registry.
Hermes and OpenClaw accept provider configuration without a curated model list.
Cursor Cloud obtains its account's model list from Cursor. These paths do not
need a static entry per upstream release. Local OpenCode discovery returned
current models, including Muse Spark 1.3 and Nemotron 3.5 Lightning.

Anthropic describes Mythos 5.1 as invitation-only in the
[Fable 5.1 documentation](https://platform.claude.com/docs/en/models/fable-5-1/overview).
The public current-model catalog does not publish a selectable ID for it. Keep
account discovery and custom IDs available instead of inventing an ID. Grok
4.7 Fast is available in Grok Build and Cursor, but its exact account-specific
CLI variant ID was not exposed locally. It is not a public xAI API model.
Image, video, audio, and embedding models are outside these coding-agent pickers.

<a name="source-doc-adapter-model-audit-2026-09-22--prior-work-checked"></a>

#### Prior work checked

Fable 5.1 was already merged in [#12730](https://github.com/paperclipai/paperclip/pull/12730).
Astra was already merged in [#12851](https://github.com/paperclipai/paperclip/pull/12851).
The Grok 4.6/4.5 proposal [#11324](https://github.com/paperclipai/paperclip/pull/11324)
was closed and parked by its author. This update preserves the newer CLI-default
sentinel behavior from [#12062](https://github.com/paperclipai/paperclip/pull/12062).
Open model-discovery work such as [#13127](https://github.com/paperclipai/paperclip/pull/13127)
and [#13565](https://github.com/paperclipai/paperclip/pull/13565) is separate from
these catalog and effort corrections. No open PR covering the newly added IDs
was found before implementation.

---

<a name="source-doc-adapter-model-audit-2026-10-02"></a>

## Adapter model and harness audit: October 2, 2026

来源 `doc/adapter-model-audit-2026-10-02.md`

<a name="source-doc-adapter-model-audit-2026-10-02--adapter-model-and-harness-audit-october-2-2026"></a>

### Adapter model and harness audit: October 2, 2026

This audit follows the [September 22, 2026 audit](#source-doc-adapter-model-audit-2026-09-22).
It covers model selection in the coding-agent adapters and the shared harness
pins in the runner, the provider pack, and the evaluation image. Catalog
entries identify models; provider accounts and installed CLIs determine access.
No agent defaults or saved model selections are migrated.

<a name="source-doc-adapter-model-audit-2026-10-02--model-changes"></a>

#### Model changes

| Adapter | Changes from the audit |
| --- | --- |
| Codex and the Codex runner catalog | Add GPT-6.1 Sol (`gpt-6.1-sol`). Expose efforts through Ultra and Fast mode, as documented. Keep `gpt-5.6-sol` as the default. Follow-up (October 6, 2026): with ChatGPT sign-in the Codex backend accepts `gpt-6.1-sol` only from Codex CLI 0.159.0 or newer (0.156.1 and older are rejected with "The 'gpt-6.1-sol' model is not supported when using Codex with a ChatGPT account."), and `gpt-6-sol` / `gpt-6-luna` entered the bundled catalog in 0.157.0. The adapter now records these floors; the environment Test and the remote runner compare the installed `codex --version` against them, so a sandbox image baked before the pin moved reports the stale CLI instead of an account error. |
| Claude on Bedrock | Add Sonnet 5.5 (`us.anthropic.claude-sonnet-5-5`), using the catalog's existing US inference-profile convention. Sonnet 5.5 IDs (direct or Bedrock-qualified) get the documented `xhigh` and `max` efforts and require Claude Code 2.1.284 or later on the CLI lane. |
| OpenCode | Add `openai/gpt-6.1-sol` and `anthropic/claude-sonnet-5-5` to the static fallback used by remote environments. Both IDs are present in the OpenCode model registry. |
| Claude Code (direct) | No change in this audit. [#14993](https://github.com/paperclipai/paperclip/pull/14993) (merged October 5, 2026, superseding #14816) adds Sonnet 5.5 (`claude-sonnet-5-5`, Claude Code 2.1.284 or later) and refreshes the Claude runtime. |
| Grok Build, Gemini CLI, Kimi Code, Cursor | No new verified model IDs. Grok 4.7, Gemini 3.8 Flash, and Kimi K3 remain the newest documented models. |

<a name="source-doc-adapter-model-audit-2026-10-02--harness-changes"></a>

#### Harness changes

| Harness | Before | After |
| --- | --- | --- |
| Codex CLI (shared provider pack) | 0.156.0 | 0.160.0 |
| OpenCode (shared provider pack) | 1.18.32 | 1.18.34 |
| Grok CLI (`@xai-official/grok`) | 1.0.41 | 1.0.46 |
| Gemini CLI | 0.60.0 | 0.62.0 |
| Kimi Code CLI | 2.0.2 | 2.1.1 |
| Cursor CLI | 2026.09.18-9a7762b | 2026.10.01-e373342 |
| GitHub CLI | 2.101.0 | 2.102.0 |
| Claude Agent SDK / Claude Code | 0.3.280 / 2.1.280 | 0.3.286 / 2.1.286 via #14993 (merged); this branch keeps that pin |
| Hermes | 0.19.0 | 0.19.0 (current) |
| ACPX, `claude-agent-acp`, `codex-acp` bridges | 0.13.1 / 0.73.0 / 1.6.2 | Unchanged; separately qualified |
| Pi (`@earendil-works/pi-coding-agent`) | 0.87.1 (fleet image) | Unchanged; Pi 1.0 is qualified upstream in the Pi runner stack |

The remote Codex compatibility window moves to `>=0.149.0 <0.161.0`. The
minimum stays fixed. See
[paperclip-runner-compatibility.md](architecture/paperclip-runner-compatibility.md).

<a name="source-doc-adapter-model-audit-2026-10-02--sources-and-verification"></a>

#### Sources and verification

- [OpenAI's Codex model guide](https://learn.chatgpt.com/docs/models) lists
  GPT-6.1 Sol (`gpt-6.1-sol`) with reasoning efforts from Light to Ultra and
  Standard and Fast modes at launch. The bundled Codex 0.160.0 model metadata
  also contains `gpt-6.1-sol`. The same page records that `gpt-5.4` and
  `gpt-5.4-mini` retired from Codex with ChatGPT sign-in on August 31, 2026,
  and that `gpt-5.5` retires from Codex with ChatGPT sign-in on October 14,
  2026. Neither retirement applies to the OpenAI API, so the picker keeps
  those IDs for API-key users; see "Deferred items".
- [Codex CLI releases](https://github.com/openai/codex/releases) 0.157.0
  through 0.160.0 add GPT-6 Sol and Luna metadata, app-server pagination, and
  authoritative provider catalogs. The Linux x64 executable digest comes from
  the integrity-verified `@openai/codex@0.160.0-linux-x64` archive.
- [Claude Sonnet 5.5](https://platform.claude.com/docs/en/models/sonnet-5-5/overview)
  documents the Bedrock ID `anthropic.claude-sonnet-5-5` and the September 28,
  2026 release. The [Claude Code changelog](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
  entry for 2.1.284 adds `claude-sonnet-5-5`, so that version is the CLI minimum. [Models overview](https://platform.claude.com/docs/en/about-claude/models/overview)
  lists `xhigh` and `max` effort support for the 5.5 generation.
- [OpenCode releases](https://github.com/anomalyco/opencode/releases)
  1.18.33 and 1.18.34 contain fixes only. The OpenCode model registry at
  models.dev lists both added provider-qualified IDs.
- Grok CLI 1.0.46 is the `latest` tag on npm. [xAI's model list](https://docs.x.ai/docs/models)
  still ends at Grok 4.7. Gemini CLI 0.62.0 and Kimi Code 2.1.1 are the
  `latest` tags on npm; [Google's model catalog](https://ai.google.dev/gemini-api/docs/models)
  and [Kimi's model page](https://www.kimi.com/code/docs/en/kimi-code/models.html)
  list no newer coding models.
- Cursor CLI 2026.10.01-e373342 is the version the official installer
  resolves; the pinned archive digest comes from the versioned tarball, and
  the extracted binary reports that version. [Cursor's catalog](https://cursor.com/docs/models-and-pricing)
  shows new Grok 4.7 500k and Kimi K3 rows without exact CLI IDs, so no
  fallback IDs were added.
- [GitHub CLI 2.102.0](https://github.com/cli/cli/releases/tag/v2.102.0)
  contains security fixes for download commands. The pinned digest matches the
  release `checksums.txt`.
- [Hermes on PyPI](https://pypi.org/project/hermes-agent/) remains at 0.19.0.

<a name="source-doc-adapter-model-audit-2026-10-02--deferred-items"></a>

#### Deferred items

- `gpt-5.4` and `gpt-5.4-mini` stay in the Codex picker because the OpenAI API
  still serves them. A later audit can remove them once API retirement is
  published or operators confirm no API-key agents depend on them. `gpt-5.5`
  needs the same review after October 14, 2026.
- The ACP bridges (ACPX 0.19.4, `claude-agent-acp` 0.85.1, `codex-acp` 2.1.1)
  are newer upstream. They carry reviewed patches and qualified executable
  digests, so they need a separate qualification campaign rather than a pin
  bump. ACPX 0.15.1 and 0.17.0 also change message limits and session
  journal records.
- Pi 1.0.0 is published, but the runner's Pi profile and the fleet image stay
  on the qualified 0.84.2 / 0.87.1 pins until the Pi 1.0 runner stack lands.
- The native Grok runtime (`native:grok` 1.0.13) is bound by a qualified
  profile digest and is not refreshed by this audit.
- Claude Mythos 5.1 remains invitation-only with no public selectable ID.
- Cursor's exact IDs for Grok 4.7 500k, Kimi K3, and GLM 5.3 are not shown
  in the documentation and the unauthenticated CLI returns no list.

---

<a name="source-doc-adapter-model-audit-2026-10-23"></a>

## Adapter model and harness audit: October 23, 2026

来源 `doc/adapter-model-audit-2026-10-23.md`

<a name="source-doc-adapter-model-audit-2026-10-23--adapter-model-and-harness-audit-october-23-2026"></a>

### Adapter model and harness audit: October 23, 2026

This audit follows the [October 2, 2026 audit](#source-doc-adapter-model-audit-2026-10-02).
It covers model selection in the coding-agent adapters and the CLI pins in the
evaluation sandbox image. Catalog entries identify models; provider accounts
and installed CLIs determine access. No agent defaults or saved model
selections are migrated.

<a name="source-doc-adapter-model-audit-2026-10-23--model-changes"></a>

#### Model changes

| Adapter | Changes from the audit |
| --- | --- |
| Codex | No new selectable model IDs. Codex 0.160.0 through 0.164.0 ship the same bundled model set, which the picker already lists (including GPT-6 Astra, GPT-5.6 Terra, and GPT-5.6 Luna). OpenAI retired `gpt-5.5` (October 14, 2026) and `gpt-5.4` / `gpt-5.4-mini` (August 31, 2026) from Codex with ChatGPT sign-in. The API and API-key Codex sessions still serve them, so they stay in the picker. When the backend rejects one of them for a ChatGPT account, the environment Test (legacy CLI and Paperclip Runner) now names the retirement and the documented replacement instead of suggesting a stale CLI, a plan restriction, or generic account checks. |
| OpenCode | Add `anthropic/claude-haiku-5-5` and `google/gemini-4-argon` to the static fallback used by remote environments and the Paperclip Runner picker. Both IDs are in the OpenCode model registry (models.dev). |
| Claude Code (direct and Bedrock) | Claude Haiku 5.5 is covered by [#16708](https://github.com/paperclipai/paperclip/pull/16708); this audit does not duplicate it. Haiku 5.5 needs Claude Code 2.1.293 or later and supports all five effort levels. |
| Gemini CLI | Gemini 4 Argon (`gemini-4-argon`) is generally available on the Gemini API, but Gemini CLI 0.65.0 does not register it. Deferred. |
| Grok Build, Kimi Code, Cursor | No new verified model IDs. Grok 4.7 and Kimi K3 remain the newest documented models. |

<a name="source-doc-adapter-model-audit-2026-10-23--harness-changes"></a>

#### Harness changes

| Harness | Before | After |
| --- | --- | --- |
| Grok CLI (`@xai-official/grok`) | 1.0.46 | 1.0.70 |
| Gemini CLI | 0.62.0 | 0.65.0 |
| Kimi Code CLI | 2.1.1 | 2.3.3 |
| Cursor CLI (sandbox layer) | 2026.10.01-e373342 | 2026.10.22-27dcf5f |
| GitHub CLI | 2.102.0 | 2.103.3 |
| Codex CLI (shared provider pack) | 0.160.0 | Unchanged here; [#17245](https://github.com/paperclipai/paperclip/pull/17245) moves it to 0.163.0 |
| Claude Agent SDK / Claude Code | 0.3.286 / 2.1.286 | Unchanged; see "Deferred items" |
| OpenCode (shared provider pack) | 1.18.34 | Unchanged; see "Deferred items" |
| Hermes | 0.19.0 | 0.19.0 (newest on PyPI) |

These pins change only the evaluation image's sandbox layer. They must stay
aligned with the fleet sandbox image definition.

<a name="source-doc-adapter-model-audit-2026-10-23--sources-and-verification"></a>

#### Sources and verification

Research date: October 23, 2026. Harness pins rechecked October 26, 2026.

- [Codex models](https://learn.chatgpt.com/docs/models) states the GPT-5.5
  retirement ("Effective October 14, 2026 ... GPT-5.5 retires from Codex for
  users signed in with ChatGPT"), its replacements (GPT-6.1 Sol on paid plans,
  GPT-6 Luna on Free and Go), the GPT-5.4 retirement and its replacements
  (`gpt-6-sol`, `gpt-6-luna`), and that API-key sessions are not affected.
- The bundled `codex-rs/models-manager/models.json` is unchanged in model set
  from [rust-v0.160.0](https://github.com/openai/codex/releases/tag/rust-v0.160.0)
  to [rust-v0.164.0](https://github.com/openai/codex/releases/tag/rust-v0.164.0),
  the npm `latest` release on October 26, 2026.
- [Claude Haiku 5.5](https://platform.claude.com/docs/en/models/haiku-5-5/overview)
  was released October 7, 2026. The
  [Claude Code changelog](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
  entry for 2.1.293 adds `claude-haiku-5-5`.
- [models.dev](https://models.dev/api.json) lists `anthropic/claude-haiku-5-5`
  and `google/gemini-4-argon`. The OpenCode 1.18.34 executable's bundled
  snapshot predates both. Paperclip Runner binds the selected model into the
  OpenCode provider configuration, so the snapshot does not limit it.
- [Gemini 4 Argon](https://ai.google.dev/gemini-api/docs/models/gemini-4-argon)
  is generally available since October 13, 2026. Gemini CLI 0.65.0
  (`packages/core/src/config/models.ts`) has no entry for it, and pull requests
  adding it to the CLI are still open.
- Grok CLI 1.0.70, Gemini CLI 0.65.0, and Kimi Code 2.3.3 are the npm `latest`
  tags on October 26, 2026. xAI publishes no Grok CLI changelog; `-m`,
  `--effort`, and `grok models` are unchanged in the
  [CLI reference](https://docs.x.ai/build/cli/reference.md) and in
  `grok --help` from 1.0.70.
  [Kimi Code 2.2.0 and 2.3.0](https://github.com/MoonshotAI/kimi-code/releases)
  remove the `kaos` MCP executor and require qualified plugin skill names;
  Paperclip uses neither. Kimi Code 2.3.2 stops the agent from launching
  swarms by itself, so `kimi -p` and ACP sessions no longer start swarms;
  2.3.1 and 2.3.3 are fixes and prompt changes. `-m`, `-p`,
  `--output-format`, and `acp` are unchanged in `kimi --help` from 2.3.3.
  Gemini CLI 0.65.0 makes workspace settings read-only in untrusted folders;
  Paperclip writes only home settings and sets `GEMINI_CLI_TRUST_WORKSPACE`
  for remote runs.
- Cursor CLI 2026.10.22-27dcf5f is the version `https://cursor.com/install`
  resolves. The archive SHA-256 was computed from the versioned Linux x64
  tarball, and the extracted executable reports that version.
- [GitHub CLI 2.103.3](https://github.com/cli/cli/releases/tag/v2.103.3): the
  pinned digest matches the release `checksums.txt`. 2.103.1 through 2.103.3
  are fixes on top of 2.103.0.
- [Hermes on PyPI](https://pypi.org/project/hermes-agent/) remains at 0.19.0.
  Newer Hermes releases (v0.22.4) are published only through GitHub, the
  installer, and Docker.

<a name="source-doc-adapter-model-audit-2026-10-23--deferred-items"></a>

#### Deferred items

- **Claude runtime 2.1.286 → 2.1.308.** Claude Code's `stable` channel is
  2.1.308 (`latest` is 2.1.309), with Agent SDK 0.3.308. The range changes
  headless defaults that Paperclip runs depend on: fork subagents are on by
  default in `-p` and the Agent SDK (2.1.302), sessions with no permission
  mode start in `default` mode on third-party providers (2.1.302), and MCP
  allow rules match whole server names (2.1.299). This needs a separate runner
  qualification together with the patched `claude-agent-acp` bridge. Until then,
  Haiku 5.5 on the CLI lane needs a 2.1.293+ CLI. Once #16708 records that
  minimum, sandbox runs on an older image prepare a private CLI at the model
  minimum before launch.
- **OpenCode 1.19.x and 2.x.** OpenCode 1.19.3 generates reasoning variants
  from model options instead of catalog variants, which affects the variants
  Paperclip Runner binds. OpenCode 2 changes the SDK, event, and plugin
  contracts. Both need qualification.
- **ACP bridges.** ACPX 0.20.0, `claude-agent-acp` 0.94.0 (ACP SDK 2.0), and
  `codex-acp` 2.2.2 (breaking tool-call contract in 2.0.0) need a
  qualification campaign rather than a pin bump.
- **GitHub Copilot CLI 1.0.103.** The qualified Copilot profile binds
  Copilot 1.0.88 by immutable identity; a new profile version needs its own
  qualification. Copilot discovers models from the ACP session, so new Copilot
  models need no catalog change.
- **Pi 1.4.0** and **Hermes 0.22.x** need runtime qualification; Hermes no
  longer publishes to PyPI.
- **Gemini 4 Argon** in the Gemini CLI and Cursor catalogs: the CLI does not
  register it yet, and Cursor documents display names only.
- **Codex default model.** Codex 0.161.0 makes `gpt-6.1-sol` its default.
  Paperclip keeps `gpt-5.6-sol` so saved agents and spending do not change.
- **Hidden Codex aliases** (`gpt-daybreak-*`) are restricted to eligible
  accounts.
- **Claude Sonnet 4.5** is deprecated and retires November 30, 2026. It stays
  in the picker until then.
- **Claude Mythos 5.1** remains restricted to verified organizations.

<a name="source-doc-adapter-model-audit-2026-10-23--host-environment-baseline-failures"></a>

#### Host-environment baseline failures

Recorded once for this audit on the unchanged base (`c5ca29d`), Node 25.9.0:

- `server/src/__tests__/agent-hire-ai-connections.test.ts` fails at import
  with `AI_InvalidArgumentError: baseURL must be a non-empty string.` because
  the host injects an empty AI provider URL. Unrelated to this change.

---

<a name="source-doc-adapter-model-audit-2026-11-18"></a>

## Adapter model and harness audit: November 18, 2026

来源 `doc/adapter-model-audit-2026-11-18.md`

<a name="source-doc-adapter-model-audit-2026-11-18--adapter-model-and-harness-audit-november-18-2026"></a>

### Adapter model and harness audit: November 18, 2026

This audit follows the [October 23, 2026 audit](#source-doc-adapter-model-audit-2026-10-23).
It covers model selection in the coding-agent adapters and the CLI pins in the
evaluation sandbox image. Catalog entries identify models; provider accounts
and installed CLIs determine access. No agent defaults or saved model
selections are migrated.

<a name="source-doc-adapter-model-audit-2026-11-18--model-changes"></a>

#### Model changes

| Adapter | Changes from the audit |
| --- | --- |
| Claude Code (direct and Bedrock) | Add Claude Fable 5.2 (`claude-fable-5-2`; Bedrock `global.anthropic.claude-fable-5-2`) at the top of the picker. Fable 5.1 stays selectable after the current-generation models. Fable 5.2 supports all five effort levels and needs Claude Code 2.1.321 or later. The CLI-lane Test and launch report that minimum. Paperclip Runner (ACPX Claude) now rejects a model whose minimum is above the Claude Code that its Agent SDK bundles, with a named version error. |
| Codex | Add `gpt-6.2-sol` and `gpt-6.2-astra` with Fast mode and the `low` to `ultra` efforts. Both need Codex 0.169.1 or later. On an older CLI, native Codex runs fall back to `gpt-6.1-sol` or `gpt-6-astra` and show a message. ACPX Codex in Paperclip Runner rejects them before launch with a named version error. The default stays `gpt-6.1-sol`. |
| OpenCode | Add `openai/gpt-6.2-sol`, `openai/gpt-6.2-astra`, `anthropic/claude-fable-5-2`, `google/gemini-4-carbon`, and `google/gemini-4-hydrogen` to the static fallback. All five IDs are in the OpenCode model registry (models.dev). |
| Gemini CLI | No change. Gemini CLI 0.68.0 still registers no Gemini 4 model. Deferred. |
| Grok Build, Kimi Code, Cursor, Pi, Hermes | No new verified model IDs. |

<a name="source-doc-adapter-model-audit-2026-11-18--harness-changes"></a>

#### Harness changes

| Harness | Before | After |
| --- | --- | --- |
| Grok CLI (`@xai-official/grok`) | 1.0.70 | 1.0.89 |
| Gemini CLI | 0.65.0 | 0.68.0 |
| Cursor CLI (sandbox layer) | 2026.10.22-27dcf5f | 2026.11.17-f532c45 |
| GitHub CLI | 2.103.3 | 2.105.0 |
| Kimi Code CLI | 2.3.3 | Unchanged; see "Deferred items" |
| Codex CLI (shared provider pack) | 0.160.0 | Unchanged; see "Deferred items" |
| Claude Agent SDK / Claude Code | 0.3.286 / 2.1.286 | Unchanged; see "Deferred items" |
| OpenCode (shared provider pack) | 1.18.34 | Unchanged; see "Deferred items" |
| Hermes | 0.19.0 | 0.19.0 (newest on PyPI) |

These pins change only the evaluation image's sandbox layer. They must stay
aligned with the fleet sandbox image definition. Native Grok uses its separate
1.0.13 prerequisite and does not use the global Grok CLI.

Fable 5.2 and GPT-6.2 do not run on Paperclip Runner in managed sandboxes
until a Paperclip release with newer provider-pack harnesses is rolled out and
a sandbox image that carries it is promoted. On Paperclip Runner, Fable 5.2
fails before launch with the named Claude Code version error, and GPT-6.2
falls back as described above. The legacy Claude CLI lane already installs a
private Claude Code at the model minimum when the sandbox can reach the npm
registry.

<a name="source-doc-adapter-model-audit-2026-11-18--sources-and-verification"></a>

#### Sources and verification

Research date: November 18, 2026.

- [Claude Code changelog](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md),
  2.1.321: "Added Claude Fable 5.2 (`claude-fable-5-2`), now the default Fable
  model". npm `latest` is 2.1.327. `@anthropic-ai/claude-agent-sdk` 0.3.N
  declares `claudeCodeVersion` 2.1.N (checked for 0.3.286, 0.3.321, and 0.3.327).
- [Claude models overview](https://platform.claude.com/docs/en/about-claude/models/overview):
  Fable 5.2's API ID is `claude-fable-5-2` and its Amazon Bedrock ID is
  `global.anthropic.claude-fable-5-2`. Claude Mythos 5.2 has limited availability.
- [Effort](https://platform.claude.com/docs/en/build-with-claude/effort):
  "Claude Fable 5.2 supports all five effort levels."
- The bundled `codex-rs/models-manager/models.json` lists `gpt-6.2-sol` and
  `gpt-6.2-astra` (visibility `list`, `minimal_client_version` 0.166.0,
  efforts `low` to `ultra`, `fast` tier) from
  [rust-v0.169.1](https://github.com/openai/codex/releases/tag/rust-v0.169.1).
  [rust-v0.169.0](https://github.com/openai/codex/releases/tag/rust-v0.169.0)
  does not list them. 0.170.0 is the npm `latest`. The catalog orders
  GPT-6.2 Sol before GPT-6.2 Astra.
- [models.dev](https://models.dev/api.json) lists `openai/gpt-6.2-sol`,
  `openai/gpt-6.2-astra`, `anthropic/claude-fable-5-2`,
  `google/gemini-4-carbon`, and `google/gemini-4-hydrogen`.
- Gemini CLI 0.68.0 `packages/core/src/config/models.ts` has no Gemini 4
  entry. The 0.66.0 to 0.68.0 release notes contain fixes only for the
  `-p`, `--model`, and settings paths that Paperclip uses.
- Grok CLI 1.0.89 and Gemini CLI 0.68.0 are the npm `latest` tags.
- Cursor CLI 2026.11.17-f532c45 is the version `https://cursor.com/install`
  resolves. The archive SHA-256 was computed from the versioned Linux x64 tarball.
- [GitHub CLI 2.105.0](https://github.com/cli/cli/releases/tag/v2.105.0): the
  pinned digest matches the release `checksums.txt`.
- [Hermes on PyPI](https://pypi.org/project/hermes-agent/) remains at 0.19.0.

<a name="source-doc-adapter-model-audit-2026-11-18--deferred-items"></a>

#### Deferred items

- **Provider-pack runtimes.** Resolved on 2026-11-19 by a follow-up pull request
  that pins Codex 0.170.0 and Agent SDK 0.3.328 (Claude Code 2.1.328) and moves the
  native remote Codex window to `>=0.149.0 <0.171.0`. That pull request records
  the Claude 2.1.286 → 2.1.328 headless-default review. OpenCode 1.19.x still
  needs its own qualification.
- **Kimi Code 2.6.3.** The native Kimi profile binds 2.3.3 with a patched
  distribution closure. A new version needs its own qualification.
- **GPT-6.1 Terra** is in the Codex catalog. [#18486](https://github.com/paperclipai/paperclip/pull/18486)
  adds it; this audit does not duplicate it.
- **Claude Haiku 5.5** in the Claude Code picker is covered by
  [#16708](https://github.com/paperclipai/paperclip/pull/16708).
- **Claude Mythos 5.2** has limited availability.
- **Gemini 4** (Argon, Carbon, Hydrogen) in the Gemini CLI and Cursor catalogs:
  the CLI does not register them, and Cursor documents display names only.
- **GPT-6.2 API pricing.** The reviewed Codex rate card has no GPT-6.2 entry,
  so direct-API receipts for it stay unpriced until the card is reviewed.

<a name="source-doc-adapter-model-audit-2026-11-18--host-environment-baseline-failures"></a>

#### Host-environment baseline failures

Recorded once for this audit, Node 25.9.0:

- Server tests that create an AI provider fail at import with
  `AI_InvalidArgumentError: baseURL must be a non-empty string.` because the
  host sets `ANTHROPIC_BASE_URL` to an empty value. They pass with it unset.
- Under full-package parallel runs, Claude and Codex adapter tests that use SSH
  and sandbox fixtures exceed the 5-second test timeout on this host. The
  failing set differs between runs. Each file passes when run alone or with
  `--testTimeout=60000`.

---

<a name="source-doc-adapter-model-audit-2026-11-22"></a>

## Adapter model audit: November 22, 2026

来源 `doc/adapter-model-audit-2026-11-22.md`

<a name="source-doc-adapter-model-audit-2026-11-22--adapter-model-audit-november-22-2026"></a>

### Adapter model audit: November 22, 2026

This audit follows the [November 18, 2026 audit](#source-doc-adapter-model-audit-2026-11-18).
It adds Gemini 4 Neon where its neighbouring Gemini 4 models already appear,
records the Google Antigravity model catalog for the pinned ACP server 1.5.2,
and maps which Gemini models each Google sign-in route can reach. Catalog
entries identify models; accounts, plans and keys determine access. No agent
defaults or saved model selections are migrated.

<a name="source-doc-adapter-model-audit-2026-11-22--model-changes"></a>

#### Model changes

| Adapter | Change |
| --- | --- |
| OpenCode | Add `google/gemini-4-neon` to the static fallback, ahead of Carbon, Argon and Hydrogen. |
| Google Antigravity (Paperclip Runner) | API-key connections now get a model list on every environment, generated from the pinned runtime: 14 Gemini 3 models, then the 14 Gemini 4 models marked as needing a paid Gemini API plan. Google sign-in still reads the account's own list on the Paperclip host. |
| Gemini CLI, Cursor | No change. Neither list carries a Gemini 4 model, so Neon is not added on its own. Gemini CLI support for Gemini 4 stays deferred as in the November 18 audit. |
| Claude Code, Codex, Grok Build, Kimi Code, Pi, Hermes | No change. |

<a name="source-doc-adapter-model-audit-2026-11-22--google-antigravity-model-catalog-acp-server-152"></a>

#### Google Antigravity model catalog (ACP server 1.5.2)

A model ID is `<family>-<level>`: the family is the base model and the level
is its thinking level. The server's levels are `minimal`, `low`, `medium`,
`high` and `extra_high`. A Google account's own list spells extra high as
`xhigh`, adds `max`, and keeps five legacy IDs that do not spell their level
(for example `gemini-3-flash-agent` is Gemini 3.5 Flash at high). One shared
module, `packages/shared/src/antigravity-models.ts`, parses and formats every
spelling; each ID formats back to itself.

| Family | Levels, in the server's order | API key | Notes |
| --- | --- | --- | --- |
| Gemini 3.8 Flash | high, medium, low | Listed (default `gemini-3.8-flash-high`) | |
| Gemini 3.7 Flash | high, medium, low | Listed | |
| Gemini 3.6 Flash | high, medium, low | Listed | |
| Gemini 3.5 Flash | high, medium, low | Listed | |
| Gemini 3.1 Pro | high, low | Listed | Sent as `gemini-3.1-pro-preview` |
| Gemini 4 Carbon | medium, high, low | Selectable, needs a paid plan | Agent Platform default is `gemini-4-carbon-medium` |
| Gemini 4 Neon | high, extra_high, medium, low | Selectable, needs a paid plan | |
| Gemini 4 Hydrogen | high, extra_high, medium, low | Selectable, needs a paid plan | |
| Gemini 4 Argon | high, medium, low | Selectable, needs a paid plan | Vertex serves it only at location `global` |

No family offers `minimal` in 1.5.2. The earlier 25-model API-key lineup (five
families times five levels) was wrong; the real list has 14 models.

`node packages/paperclip-runner/scripts/generate-antigravity-models.mjs`
writes `packages/shared/src/antigravity-models.generated.ts` on darwin-arm64.
It starts the pinned, patched runtime with a placeholder API key (the server
does not check the key and builds this list locally), opens one session
without a prompt, and reads its model list. It also reads the families and
levels from the server's own catalog table in the verified vendor archive and
stops if the two disagree. The file records the runtime version and the
darwin-arm64 vendor archive and closure digests. Its `--check` mode
runs in the runner's TypeScript build and fails when the checked-in runtime
declaration changes or the file was edited by hand.

<a name="source-doc-adapter-model-audit-2026-11-22--routes-to-each-model"></a>

#### Routes to each model

| Route | Gemini 3 (Flash, 3.1 Pro) | Gemini 4 (Carbon, Neon, Hydrogen, Argon) | State |
| --- | --- | --- | --- |
| Personal Google sign-in | Whatever the account's list offers | Whatever the account's list offers | Local Paperclip host only. Not exercised with a Gemini 4 account. |
| Gemini API key | Listed by the server | Not listed; selected through Paperclip's exact-model admission | Local and cloud environments. Gemini 4 needs a key on a paid plan with Gemini 4 quota. |
| Agent Platform (Vertex) | Listed | Listed | Advertised by the server; Paperclip has no Agent Platform connection. |

How a Gemini 4 model runs with an API key: the server marks the Gemini 4
families `agent_platform_only`, so a session started on its default model
refuses a later `set_model` to Neon. Paperclip does not start that way.
Its exact-model admission asks for the requested model when the session is
created. The server then keeps the model as a "custom model", sends the base
model with the thinking level to the Gemini Developer API, and the owned
admission patch checks that both match the requested ID before it acknowledges
the session. This needs no change to the admission patch and no
`AGY_ACP_DEFAULT_MODEL`.

<a name="source-doc-adapter-model-audit-2026-11-22--sources-and-verification"></a>

#### Sources and verification

Research date: November 22, 2026.

- The pinned server's `model_selection.py` (ACP server 1.5.2, darwin-arm64
  archive `123a16d5…4845`) defines the families, their levels,
  `agent_platform_only`, the account level spellings (`xhigh`, `max`) and the
  legacy IDs.
- Live, prompt-free check on darwin-arm64: one `gemini-api-key` session listed
  exactly the 14 IDs above, with `gemini-3.8-flash-high` current. The generated
  file is that list.
- Live, prompt-free check of admission: for all 28 IDs (14 Gemini 3 and 14
  Gemini 4) a session created with Paperclip's admission request returned an
  admission receipt for the exact ID, and `session/set_model` to the same ID
  was accepted. As a control, `set_model` to `gemini-4-neon-high` on a default
  API-key session was refused with "not available for the current
  authentication method".
- The Gemini Developer API model list for the test key includes
  `models/gemini-4-neon`, `gemini-4-carbon`, `gemini-4-hydrogen` and
  `gemini-4-argon`, all with thinking. The key is free tier, so no prompt was
  sent; Neon inference on a paid key is not yet observed.
- OpenRouter's public model list (`/api/v1/models`) includes
  `google/gemini-4-neon` (and a `:batch` variant). The models.dev registry that
  OpenCode reads lists `gemini-4-neon` under `google`, `google-vertex` and
  `openrouter`.

<a name="source-doc-adapter-model-audit-2026-11-22--open-items"></a>

#### Open items

- Observe one accepted Neon prompt per level with a Gemini API key on a paid
  plan; until then the Gemini 4 API-key lineup is admitted but not inferred.
- When Google refuses a model at run time (quota of zero, unknown model, or an
  auth-method refusal), the run should show the plain-language message from
  `antigravityModelRefusalMessage` instead of the provider's text. The runner
  driver owns that classification.
- Agent Platform connections and remote Google sign-in remain open decisions
  in the [qualification plan](PLANS-6.md#source-doc-plans-2026-11-22-antigravity-qualification).

---

<a name="source-doc-adapter-model-audit-2026-12-13"></a>

## Adapter model audit: December 13, 2026

来源 `doc/adapter-model-audit-2026-12-13.md`

<a name="source-doc-adapter-model-audit-2026-12-13--adapter-model-audit-december-13-2026"></a>

### Adapter model audit: December 13, 2026

This audit follows the [November 22, 2026 audit](#source-doc-adapter-model-audit-2026-11-22).
It adds GPT-6.3 Astra, moves the Paperclip Runner provider pack to Codex 0.177.4
so that GPT-6.3 Astra runs on Paperclip Runner's default Codex profile, and
refreshes the evaluation image's Grok, Gemini, Cursor and GitHub CLI pins. No
agent defaults or saved model selections are migrated.

Research date: December 13, 2026.

<a name="source-doc-adapter-model-audit-2026-12-13--model-changes"></a>

#### Model changes

| Adapter | Change |
| --- | --- |
| Codex (`codex_local`, Paperclip Runner `provider: "codex"`) | Add `gpt-6.3-astra` first in the picker. Efforts: low, medium, high, xhigh, max, ultra. Fast mode allowed. CLI floor 0.177.3. |
| OpenCode | Add `openai/gpt-6.3-astra` to the static fallback. |
| Claude Code, Grok Build, Gemini CLI, Cursor, Kimi Code, Pi, Hermes, Antigravity | No change. |

The Codex default stays `gpt-6.1-sol`. GPT-6.3 Astra is not on the reviewed
OpenAI rate card in `server/src/services/codex-pricing.ts` (neither is GPT-6.2),
so it is not priced there.

<a name="source-doc-adapter-model-audit-2026-12-13--gpt-63-astra"></a>

##### GPT-6.3 Astra

- ID: `gpt-6.3-astra`. OpenAI released it on December 11, 2026 for ChatGPT and
  Codex ([Codex models](https://learn.chatgpt.com/docs/models)).
- Codex's bundled catalog first lists it in
  [rust-v0.177.3](https://github.com/openai/codex/releases/tag/rust-v0.177.3)
  ([openai/codex#67276](https://github.com/openai/codex/pull/67276)). The entry
  declares `minimal_client_version` 0.177.0, but 0.177.0 and 0.177.1 do not list
  the model, so Paperclip's floor is 0.177.3, the same rule as GPT-6.2.
- Catalog entry in 0.177.4: efforts `low`, `medium`, `high`, `xhigh`, `max`,
  `ultra` and `persistent`; default `low`; Fast service tier; context window
  272,000 (up to 872,000); `supported_in_api: true`; ChatGPT plans include Plus,
  Pro, Business, Edu, Enterprise and Go.
- Paperclip does not expose `persistent`. It was not verified through Paperclip
  Runner, and Codex filters it out on Bedrock and Vertex AI because those
  providers reject its reasoning setting.
- Bedrock: Codex 0.177.3 adds Bedrock and Vertex AI catalog entries
  (`global.openai.gpt-6.3-astra`, `us.openai.gpt-6.3-astra`). Paperclip has no
  Codex Bedrock picker, so nothing changes there.
- An older remote Codex CLI falls back to `gpt-6.2-astra` (0.169.1 or newer),
  then `gpt-6-astra`, with a visible message.

<a name="source-doc-adapter-model-audit-2026-12-13--harness-changes"></a>

#### Harness changes

| Runtime | Promoted staging (Nov 20) | master before | This refresh | Upstream latest |
| --- | --- | --- | --- | --- |
| Codex (provider pack) | 0.170.0 | 0.170.0 | **0.177.4** | 0.177.4 |
| Remote Codex window | `<0.171.0` | `<0.171.0` | **`<0.178.0`** | — |
| codex-acp bridge | 1.6.2 | 1.6.2 | 1.6.2 (runtime override 0.177.4) | 2.14.1 |
| Claude Agent SDK / Claude Code | 0.3.328 / 2.1.328 | same | unchanged | 0.3.346 / 2.1.346 |
| claude-agent-acp bridge | 0.73.0 | same | unchanged | 0.117.1 |
| ACPX | 0.22.0 | same | unchanged | 0.25.0 |
| OpenCode | 1.18.34 | same | unchanged | 1.19.6 |
| Grok CLI (image) | 1.0.89 | same | **1.0.112** | 1.0.112 |
| Gemini CLI (image) | 0.68.0 | same | **0.73.0** | 0.73.0 |
| Cursor CLI (image) | 2026.11.17-f532c45 | same | **2026.12.10-bbb5732** | same |
| GitHub CLI (image) | 2.105.0 | same | **2.107.0** | 2.107.0 |
| Kimi Code (image) | 2.3.3 | same | unchanged | 2.10.0 |
| Hermes (PyPI) | 0.19.0 | same | unchanged | 0.19.0 |

The promoted staging values come from the November 20 rollout
(snapshot `fleet-sbx-4033e2576761-4ac513901fa8`).

<a name="source-doc-adapter-model-audit-2026-12-13--codex-01774-qualification"></a>

##### Codex 0.177.4 qualification

- Linux x64 executable `vendor/x86_64-unknown-linux-musl/bin/codex` from
  `@openai/codex@0.177.4-linux-x64` has SHA-256
  `3a06dba71debee8e224a2456767df20081b94478eae5341af05a8ba5f132885f` and
  reports `codex-cli 0.177.4`.
- Codex 0.175.0 restricts `-c`/`--config` to a frozen list of legacy keys
  ([openai/codex#65357](https://github.com/openai/codex/pull/65357)); the
  `app-server` subcommand skips that check. Every key the legacy `codex exec`
  path passes is on the list, and the real 0.177.4 binary parses them while it
  rejects an unknown key.
- The release notes for 0.171.0 through 0.177.4 document no app-server protocol
  break.
- Cross-version resume: a thread persisted by the real 0.170.0 app-server
  (synthetic rollout, no model call) resumed on the real 0.177.4 app-server with
  its turn intact, and 0.177.4 accepted `gpt-6.3-astra` for the resumed thread.
- The codex-acp bridge stays at 1.6.2. Its command digest attests the bridge
  release, so it does not change. Paperclip does not route the ACPX bridge with
  Codex (`aiRoutingHarness`); the bridge's runtime override moves with the pack.
- Upgrade safety: Paperclip Runner's default Codex profile (`provider: "codex"`)
  does not bind a saved session to the Codex version, so the next run resumes
  the saved Codex thread on 0.177.4 (see the cross-version check below). The
  ACPX profile records the runtime version: a settled session saved with 0.170.0
  starts fresh in the same workspace, and an in-flight turn gets
  `provider_state_incompatible` with its state kept
  (`native-session-resume.test.ts`, `acpx_saved_state_incompatible.rs`).

<a name="source-doc-adapter-model-audit-2026-12-13--deferred"></a>

#### Deferred

- Claude Agent SDK 0.3.346 (Claude Code 2.1.346), claude-agent-acp 0.117.1,
  ACPX 0.25.0, OpenCode 1.19.6, codex-acp 2.x: no new model needs them. Each
  needs its own bridge and session qualification.
- Kimi Code 2.10.0: still needs native qualification (carried from the
  November audit).
- `persistent` effort for GPT-6.3 Astra: not verified through Paperclip Runner.
- OpenAI removed GPT-5.6 Sol and Terra from the Codex picker for most users on
  December 2, 2026 and switches affected threads from December 23
  ([Codex models](https://learn.chatgpt.com/docs/models)). Paperclip's
  floor-free compatibility fallback is `gpt-5.6-sol`. It is not retired yet, so
  nothing changes here; review it before December 23.
- GPT-6.1 Terra is covered by open PR #18486; not duplicated.
- No new Claude, Grok or Gemini model was released between November 22 and
  December 13, 2026 ([Anthropic news](https://www.anthropic.com/news)).

<a name="source-doc-adapter-model-audit-2026-12-13--sources"></a>

#### Sources

- [Codex models](https://learn.chatgpt.com/docs/models)
- [openai/codex releases](https://github.com/openai/codex/releases)
  (rust-v0.171.0 through rust-v0.177.4)
- Codex bundled catalogs:
  `codex-rs/models-manager/models.json` at rust-v0.177.0, 0.177.1, 0.177.3, 0.177.4
- npm registry: `@openai/codex`, `@anthropic-ai/claude-agent-sdk`,
  `@agentclientprotocol/codex-acp`, `@agentclientprotocol/claude-agent-acp`,
  `acpx`, `opencode-ai`, `@xai-official/grok`, `@google/gemini-cli`,
  `@moonshot-ai/kimi-code`
- [GitHub CLI v2.107.0](https://github.com/cli/cli/releases/tag/v2.107.0)
  (checksum file)
- Cursor CLI: `https://cursor.com/install` (resolves
  `downloads.cursor.com/lab/2026.12.10-bbb5732`)
- [PyPI hermes-agent](https://pypi.org/project/hermes-agent/)

---

<a name="source-doc-dot-runner-prototype"></a>

## OpenAI Dot runner prototype

来源 `doc/dot-runner-prototype.md`

<a name="source-doc-dot-runner-prototype--openai-dot-runner-prototype"></a>

### OpenAI Dot runner prototype

The reference prototype is now accompanied by an experimental Rust Runner
provider, dedicated `/mcp/runner` agent connection and durable broker. See
[OpenAI Dot with Paperclip Runner](#source-doc-openai-dot-runner) for setup and the
current qualification limits. The transport proof below remains specific to
this reference harness.

Built 2026-10-02 on the public MCP foundation from `codex/paperclip-mcp-experimental-setting`
(commit `a88448f77`), merged into the fresh `codex/dot-events-prototype` worktree.

This is a working **protocol prototype**, not a production-selectable Dot
agent. The default demo's Dot peer and task authority are synthetic. That demo
does not contact OpenAI, spend model credits, or modify an existing company.
The optional live lab below is intended to connect an actual Dot. The new provider
implements the runner's `HarnessDriver` contract and executes through
`HarnessDriverBackend`; it does not use the legacy HTTP adapter.

<a name="source-doc-dot-runner-prototype--try-it"></a>

#### Try it

After installing and building workspace dependencies:

```sh
pnpm prototype:dot
```

The command creates a temporary PostgreSQL database, company, user and task;
creates a real OAuth grant through PKCE and consent; starts two loopback HTTP
servers; subscribes to a signed event; and drives a runner assignment to
completion through authenticated MCP. It prints each successful stage and
removes the temporary state. Its synthetic Dot peer deliberately retries a
write concurrently to prove there is only one report. No credentials are
printed. This is a CLI demo, not a mock UI or a connection to your Dot account.

Fresh-worktree preparation (use the repository's pinned pnpm version):

```sh
pnpm install --no-frozen-lockfile
pnpm --filter '@paperclipai/server^...' --filter '!@paperclipai/paperclip-runner' --filter '!@paperclipai/ui' build
```

The local callback uses an injected transport restricted to one fixed synthetic
HTTPS URL and rewrites it to loopback. The production event transport retains
its HTTPS, public-IP DNS pinning and no-redirect checks.

<a name="source-doc-dot-runner-prototype--connect-a-real-dot-to-the-disposable-lab"></a>

#### Connect a real Dot to the disposable lab

The separate live lab uses the real remote webhook transport, with no synthetic
Dot peer or callback override. It still uses synthetic task admission and one
projected `save_report` tool, so it is a transport acceptance test, not production
agent scheduling. It requires an existing Dot account with custom plugins.

Expose **only port 43127** through an HTTPS tunnel, then run:

```sh
cloudflared tunnel --protocol http2 --url http://127.0.0.1:43127 --no-autoupdate
DOT_LAB_ORIGIN=https://YOUR-TUNNEL-HOST pnpm prototype:dot:live
```

Add `https://YOUR-TUNNEL-HOST/mcp/paperclip` as an OAuth MCP plugin in the
account that owns the Dot. The consent page waits for local operator approval.
The lab prints a local `control.json` path; it contains a temporary credential,
must stay local, and is removed when the lab stops. The separate control port
(43128 by default) must never be tunneled. Inspect the pending client and return
origin before approving its exact request ID:

```sh
node server/scripts/dot-runner-live-control.mjs /path/to/control.json status
node server/scripts/dot-runner-live-control.mjs /path/to/control.json approve REQUEST_ID
```

The consent page then returns to ChatGPT. Give Dot the standing instruction
printed by the lab, including the exact company and inbox task IDs. Wait for a
verified `paperclip.dot.work_available` subscription in `status`, then publish
the assignment from Paperclip's side:

```sh
node server/scripts/dot-runner-live-control.mjs /path/to/control.json queue
node server/scripts/dot-runner-live-control.mjs /path/to/control.json status
```

The expected result is a signed event delivery, Dot reading and accepting the
assignment, a report saying `17 + 25 = 42`, and a structured runner completion.
A delivered webhook alone is not a passing test. `status` exposes the report,
runner transcript and delivery outcome only over authenticated loopback.
Keep the lab and tunnel running while ChatGPT loads the newly installed tools;
the plugin directory can list them before Dot can invoke them. A stopped quick
tunnel cannot be reused just by restarting the lab. A new tunnel address needs
a plugin configured for that address and fresh OAuth consent. Restarting the
lab also discards its OAuth client registrations and grants.
Stop the lab with the local control command (`... control.json stop`), then stop
the tunnel after the test. Use this command for reliable cleanup; development
process wrappers may terminate on a signal before asynchronous cleanup finishes.
The lab expires after two hours,
revokes its connection on graceful shutdown, and deletes its temporary database
and encryption key. It never opens the user's existing Paperclip database.

<a name="source-doc-dot-runner-prototype--two-directions-two-explicit-identities"></a>

#### Two directions, two explicit identities

```mermaid
sequenceDiagram
  participant Host as Paperclip host
  participant Runner as Dot runner bridge
  participant MCP as OAuth MCP + event outbox
  participant Dot as OpenAI Dot
  Host->>Runner: Admitted task + explicit grant/agent binding
  Runner->>MCP: Persist work_available references
  MCP->>Dot: Signed webhook wakeup
  Dot-->>MCP: Receipt (does not mean work started)
  Dot->>MCP: Read inbox and assignment; accept
  MCP->>Runner: Authenticated, bound commands
  Runner-->>Host: PRP turn.started
  Dot->>MCP: Call projected tools / report progress / propose result
  MCP->>Runner: Check current authority; deduplicate request ID
  Runner-->>Host: PRP progress and structured result
  Note over Host: Paperclip decides final task disposition
  Dot->>MCP: Personal Paperclip reads/writes while idle
  Note over MCP: These retain the consenting person's identity
```

Dot's always-available personal tools come from the merged public MCP connection.
They act as the person who consented. Agent participation is separate: a trusted
host binds an already admitted run to one OAuth grant, company, agent, task,
session and turn. Connecting or selecting a task never grants impersonation.
The registry has no MCP registration tool and no generic API executor.

<a name="source-doc-dot-runner-prototype--what-is-implemented"></a>

#### What is implemented

- `DotHarnessDriver`: one turn per admitted run, explicit acceptance, bounded
  lifetime, projected tools, progress and validated `paperclip.run_result.v1`
  completion. Reports normal PRP events consumed by the existing native backend.
- `createDotRunnerMcpBridge`: six tools on the existing authenticated endpoint:
  `paperclip_dot_inbox`, `paperclip_dot_read`, `paperclip_dot_accept`,
  `paperclip_dot_tool`, `paperclip_dot_progress`, `paperclip_dot_finish`.
  Bound tools are visible only to the selected grant with write consent.
- Optional `paperclip.dot.work_available` event on the existing durable outbox.
  Its `companyId` and `taskId` identify a designated standing inbox task. Each
  assignment can concern a different task; the event carries only IDs, and Dot
  retrieves the current assignment through authenticated tools. Existing
  authorization, encrypted callback material, signed verification, retry,
  expiration, rotation and unsubscribe behavior are reused.
- Matching duplicate commands share one receipt, including simultaneous writes.
  A changed retry is rejected. Ambiguous writes remain `unknown` and are not
  redispatched. Per-run receipts are memory-only in this prototype.
- Revocation/expiry prevents further accepted commands and ends event waiting.
  The live host authority callback runs for each new operation and before
  returning tool output. The host's tool dispatcher must enforce atomic domain
  permissions, pause, ownership, approvals and budget checks at the actual write.
- Usage and cost remain unknown. Delivery does not fabricate a started turn.
  Result acceptance proposes a disposition; it does not directly set issue status.

<a name="source-doc-dot-runner-prototype--host-wiring-and-the-production-gap"></a>

#### Host wiring and the production gap

The detailed implementation proposal is in
[OpenAI Dot as a production Runner provider](plans/2026-10-02-openai-dot-runner-adapter.md).

The default app does **not** construct the bridge or advertise the Dot event.
The host must explicitly pass `enableDotPrototype: true` to
`createPublicMcpEvents`, pass the bridge as the fourth argument to
`publicMcpIngressRoutes`, and register a driver for a trusted admitted run.
The lab demonstrates that composition with synthetic admission and a single
synthetic projected tool. There is no production scheduling integration yet.

Do not enable this by supplying a fake Codex profile to the native execution
factory or by creating a heartbeat row from an MCP request. Production needs:

1. An explicit governed agent binding/consent and a qualified Dot provider in
   native admission, with task checkout, budgets, pause and policy checks.
2. Durable provider mailbox and command receipts, reconnect/recovery and
   reconciliation of uncertain tool outcomes. The event outbox already persists;
   this prototype's runner registry does not. After restart it refuses recovery.
3. Server-owned runtime tool projection/dispatch with ordinary audit receipts.
   The lab tool is not the production runner tool authority.
4. A stop policy that can handle remote autonomy honestly. Revoking Paperclip
   access cannot prove that Dot or its child tasks stopped. Active close reports
   `provider stop is unconfirmed`; interruption, steering and resume are not
   advertised. `dot-bridge:<session>` identifies this bridge, not an OpenAI task.
5. A reachable staging deployment, real Dot plugin onboarding, and a live
   event-triggered assignment before claiming client compatibility or release
   readiness. Hosted use also needs the companion Cloud broker deployed.

An existing in-flight external write can finish after revocation. Do not retry
with a fresh request ID to force a result. Inspect authoritative task state.
Unregister completed runs to release the bounded in-process registry.

<a name="source-doc-dot-runner-prototype--intended-live-onboarding"></a>

#### Intended live onboarding

1. Connect the existing Paperclip MCP plugin in developer mode and consent to
   the team and requested writes.
2. Explicitly bind that connection to the chosen Dot agent after the production
   admission work above. Show the identity and the standing inbox task.
3. Give Dot one standing instruction to subscribe to `paperclip.dot.work_available`
   for that inbox, inspect current assignments, accept intended work, use the
   projected tools, and finish with a structured result. Treat duplicate events
   as wakeups, never as another task. Avoid comment-acknowledgement loops.
4. Assign work in Paperclip and verify the entire loop with the actual account.

OpenAI now documents MCP Events for dots. Private developer-mode testing does
not require a public directory listing; public distribution is a separate review.
See [MCP Events](https://developers.openai.com/plugins/build/mcp-events),
[developer mode](https://developers.openai.com/api/docs/guides/developer-mode),
and [app review](https://developers.openai.com/plugins/deploy/app-review).

<a name="source-doc-dot-runner-prototype--verification"></a>

#### Verification

```sh
pnpm --filter @paperclipai/paperclip-runner exec vitest run src/drivers/dot/dot-harness-driver.test.ts
pnpm --filter @paperclipai/server exec vitest run src/__tests__/public-mcp.test.ts
pnpm prototype:dot
```

Runner tests cover native PRP validation, cross-company/grant/turn rejection,
unknown outcomes, concurrent retries, expiry, live authority checks, malformed
results, late writes, revocation and unsupported recovery. The MCP suite checks
real OAuth, event signatures, the opt-in catalog, personal-tool coexistence and
revocation. The CLI demo uses real TCP for both directions.

Recorded validation: eight runner tests passed; all 37 MCP tests passed; the
changed Dot scenario passed again after the final uncertainty-handling fix;
runner and server TypeScript checks passed; the loopback CLI demo passed.
Shared/server dependency builds and the runner TypeScript build also passed.
The repository-wide test/build, Rust provider qualification and hosted Cloud
acceptance were not run. Actual Dot acceptance is recorded below. This is not
a PR-ready production provider handoff.

Live-lab setup on 2026-10-02: the isolated server started, its public OAuth
discovery endpoint returned 200, and unauthenticated MCP requests returned 401.
The live script passed an explicit TypeScript check, and the 37 MCP regression
tests passed again after changing the bridge to a structural driver interface.
During that initial setup, no actual Dot connected or subscribed: native desktop automation was unavailable,
and the inspected browser account showed Dot creation rather than an existing
Dot. The temporary tunnel subsequently expired; it and the lab were stopped.
The later attempts below used the correct existing Dot account.

<a name="source-doc-dot-runner-prototype--actual-dot-attempt-2026-10-02"></a>

##### Actual Dot attempt, 2026-10-02

With the existing Dot open in the correct Chrome profile, the user approved
installing the private `Paperclip Dot Lab` plugin and its lab-only OAuth grant.
The first real callback exposed a lab bug: OAuth consent request IDs are opaque
`pcmcp_request_` tokens, not UUIDs. The live script now validates that format.
Restarting the disposable database also erased ChatGPT's cached public client
registration. The exact public client ID and redirect URI were restored only in
the verified one-company lab database; no grant or token was inserted directly.
The normal consent and PKCE exchange then completed successfully.

Chrome briefly showed `ERR_BLOCKED_BY_CLIENT`; after the user handled/retried the
page, it showed the ordinary stale-client server error instead. The browser
block's originating component was not identified. No browser protection was
disabled. It should not be confused with the separately diagnosed OAuth error.

Observed live results:

- ChatGPT called authenticated `server/discover`, `tools/list`, and `events/list`
  using MCP 2026-07-28; all returned HTTP 200.
- The plugin UI showed its connected account, 10 read tools, 6 write tools, and
  all four event definitions, including the six Dot runner actions.
- Dot found `paperclip.dot.work_available` and recognized its argument schema.
  Initially it reported no Paperclip action tools in its runtime, including the
  read-only `paperclip_connection`. An explicit @ mention did not make them
  available immediately.
- Dot also reported that its event-subscription route requires a successful
  read-only connection check, so the reduced event-only test could not proceed.
- The lab observed **zero `tools/call` or `events/subscribe` requests**, zero
  subscriptions, and zero deliveries. No assignment was queued and no report
  was saved. This is live discovery/connection evidence, **not** an end-to-end
  task or event-wakeup pass.

The first lab and tunnel were stopped too early, revoking the temporary grant
and deleting its database. Dot subsequently reported that the action tools had
become available, but its connection check failed against that offline endpoint.
This does not establish a Dot runtime incompatibility. A fresh lab and tunnel
were connected as `Paperclip Dot Lab Retry`; the new server observed Dot calling
`paperclip_connection` successfully. The first plugin definition remains
installed with its expired endpoint. Production still needs the admission,
durable mailbox, recovery and tool-authority work above.

<a name="source-doc-dot-runner-prototype--successful-real-dot-retry-2026-10-02"></a>

##### Successful real Dot retry, 2026-10-02

The replacement private plugin completed fresh dynamic client registration,
normal OAuth consent and PKCE without manual database repairs. It used the real
Dot in the user's Chrome account and the public HTTPS tunnel. The lab retained
the ordinary callback verification, DNS/IP pinning and webhook signing checks.

Observed server evidence (UTC):

| Time | Observation |
| --- | --- |
| 22:16:30 | Dot called `paperclip_connection` successfully. |
| 22:17:00 | `events/subscribe` succeeded; the verified `paperclip.dot.work_available` subscription was present. |
| 22:17:24 | The operator queued the single assignment. Its webhook was observed as `delivered` after one attempt. |
| 22:17:48 | Dot called `paperclip_dot_inbox` after the event, without another chat prompt. |
| 22:17:56 | Dot read the assignment using `paperclip_dot_read`. |
| 22:18:10 | Dot accepted it; the native Runner emitted `turn.started`. |
| 22:18:23 | Dot called `save_report` through `paperclip_dot_tool`; the lab saved exactly one report: `Dot received the Paperclip event. 17 + 25 = 42.` |
| 22:18:38 | Dot submitted a valid `paperclip.run_result.v1`; the Runner emitted `run.result.proposed`, `turn.completed` and `run.terminal` with state `succeeded`. |
| 22:18:50 | `events/unsubscribe` succeeded; no subscription remained. |

Dot's final chat message confirmed event receipt and completion. It could not
confirm complete unsubscription from its client response, but the server
independently recorded the successful unsubscribe. Removing the subscription
also removed its delivery rows, so delivery was verified before that cleanup.
Dot separately disclosed an accidental cloud desktop app inventory call during
setup; it reported opening no app content and stopping immediately. This test
proves the transport and Runner handshake, not isolation of Dot's other tools.

This is a **real event-triggered, two-way transport acceptance pass** using the
new Runner backend. It still uses synthetic admission, one disposable task and
one projected tool. It does not establish production scheduling, recovery,
budget enforcement, arbitrary personal API operations, or reliable remote stop.
The replacement lab was left running for inspection under its two-hour expiry;
the test subscription was removed and no further assignment was queued.

---

<a name="source-doc-grok-bot-agent"></a>

## Grok Bot agents (experimental)

来源 `doc/grok-bot-agent.md`

<a name="source-doc-grok-bot-agent--grok-bot-agents-experimental"></a>

### Grok Bot agents (experimental)

Grok Bot is an externally managed Paperclip agent. It uses Grok Bot's existing
apps and persistent context. It is separate from the Grok Build coding runtime.
Paperclip coordinates tasks through the managed Runner. Grok usage and spending
are not reported.

On Cloud, open **Settings → Experimental** and enable **Assistant connections
(MCP)**, **Paperclip Runner**, and **Grok Bot**. These features are opt-in.

Use **Agents → New agent → Invite external agent → Grok Bot** to set up the Bot.
The first-company dashboard model wizard does not offer external agents. Name the agent
and select its role and manager. Follow the connection instructions in Grok Bot.
Approve the fixed Paperclip company and agent in the browser. Copy the one-use
pairing code with **Copy code**; enter it only on the authorization page.
Grok plugins are account-wide, so connecting a Bot does not isolate credentials
between Bots on that Grok account.

Copy the routine instructions into the Bot's chat. Open its desktop routine's
Webhook panel and paste the URL and key into Paperclip's secure configuration.
If selecting the routine row does not open the panel, ask the Bot for a link to
that routine's Webhook panel and open the link in Grok Bot. Keep the webhook URL and key
out of chat. Use a webhook-only routine with no schedule. **Verify connection** must show both
assignment delivery and an authenticated reply before **Done** becomes available.
Use **Save & exit** to preserve unfinished setup. See the official
[routine instructions](https://cursor.com/help/grok-bot/routines).

Manage the Bot from its agent's **Runtime** settings. This shows connection
health, routine configuration, and verification. Model selection, local paths,
and runtime tests are managed outside Paperclip; use **Verify connection** to
check both directions. Use **Reconnect agent access** to restore the same agent's
connection. Select **Copy code** beside the masked one-use pairing code, then
paste it into Paperclip's authorization page. Keep it out of Bot chat.

Assign ordinary tasks to the agent. Read its progress, answer its question cards,
and review its documents and files in the task thread. The Bot can initiate a
new task from its Grok conversation through the admitted work-session tools.
The originating conversation checks the same request while admission is queued.
Neither immediate nor delayed Bot-initiated admission sends that assignment back
through the routine. Grok keeps the request ID stable until admission succeeds
or fails. Human-assigned work and continuations after an answered question still
use their normal assignment wakes.

<a name="source-doc-grok-bot-agent--files-and-completion"></a>

#### Files and completion

Use `paperclip_grok_get_upload_url` for an accepted current assignment. Compute
the exact file's SHA-256 and size, then PUT those bytes with Grok's own HTTP/file
tools. The successful response includes the attachment and its verified
`publication.evidenceRef`. Cite that reference in the completion report. No
Paperclip filesystem is exposed, and no separate upload completion call is needed.
Repeat the same request ID after a lost response. Concurrent or repeated uploads
retain one attachment and one publication receipt. Person MCP uploads remain
person uploads; they do not gain agent execution or publication authority.

The upload checks current grant, company, agent, task, work session and work mode.
Publication also verifies stored filename, byte size and SHA-256. Normal Runner
completion verifies that receipt against the upload and admitted assignment.
A visible attachment without that verified publication does not satisfy a task
that requires a file output.

<a name="source-doc-grok-bot-agent--feedback-and-pending-operations"></a>

#### Feedback and pending operations

An assignment wake starts a Grok routine. Once the Bot accepts that work,
Paperclip keeps new comments and asynchronous operation receipts durable without
starting another routine for that session. Silence does not mean the Bot is idle.
Acceptance and the final webhook handoff are serialized. If acceptance finishes
while credentials are loading, the unsent wake is cancelled. Stop and
authenticated acknowledgements remain independent of a pending HTTP response.
Human-question answers and resolved durable waits resume through normal Runner
admission and a new assignment wake.

If a tool returns pending, poll `paperclip_grok_operation_status` with the same
assignment and request IDs for its durable outcome. Do not repeat it under a new
ID or perform dependent work first. An unknown outcome requires reconciliation. At safe boundaries and before finishing,
the Bot reads its inbox and current task history for queued feedback. Current
assignment reads include these instructions, including for existing connections.

<a name="source-doc-grok-bot-agent--recovery-and-stop"></a>

#### Recovery and stop

Inspect a rejected delivery before using **Retry rejected delivery**. An uncertain
outcome needs inspection and explicit recovery; it is never sent again automatically.
Saved work remains on the task if execution fails. Reverify after clearing an
inspected recovery hold before admitting another assignment.

New assignments remain in the durable queue while the Grok connection is
unverified, revoked, or held for recovery. Readiness is checked before claiming
a new run or allocating its Runner. Already-admitted session reconciliation
keeps its recorded authority; it does not gain permission to start new work.
A configured AI connection pool selects its own provider. Its native tasks use
the pool's normal admission checks and do not require an unused Grok connection.

**Stop Paperclip work** immediately revokes the session's Paperclip authority and
stops future dispatch. Remote Grok execution may continue. Open the Grok Bot app
to inspect it. Paperclip shows reported activity, not a complete remote transcript
or computer recording.

The admitted Grok execution contract has no access to the Runner's workspace files. Its managed Runner still keeps durable recovery state, but stopping that session does not require workspace file repair. Inspect the Bot in Grok, clear the connection's recovery hold in the agent's Runtime settings, and verify the routine again before assigning new work. This records inspection without asserting global Grok termination.

Historical stopped Grok runs can have an incorrect workspace-file hold from an
earlier release. Runtime shows Recovery needed for these runs even when the
routine is healthy. After inspecting Grok, use Clear recovery hold and verify
the connection again. Paperclip retires the false file obligation only when the
original admission denied workspace access, the assignment is fenced, the
coordinator has settled, and the exact managed Runner leases have stop receipts.
Connection readiness is invalidated before task inspection, so a partial failure
cannot retain an old verified connection while removing a task hold.
The inspection preserves the old result, action uncertainty, and no-replay hold.
Send a new task message to request fresh work. Inspection does not certify global
Grok termination or delete any previously retained allocation. Such allocations
still use the existing environment cleanup controls.

---

<a name="source-doc-grok-native-runner"></a>

## Grok Build native runner

来源 `doc/grok-native-runner.md`

<a name="source-doc-grok-native-runner--grok-build-native-runner"></a>

### Grok Build native runner

Select **Grok Build** in the native runner provider selector. The stored contract is
`adapterType: "paperclip_runner"` with `provider: "acpx"`, `acpxAgent: "grok"`,
and `model: "grok-4.7"`. Existing `grok_local` agents keep their legacy adapter
until an explicit upgrade. On a qualified macOS ARM64 or Linux x64 computer,
**Harness / Runtime → Upgrade runner** preserves the agent, model, account,
instructions, and history. It starts fresh execution sessions. Advanced also
offers an explicit Runner choice. Unsupported legacy settings are rejected
before saving; select compatible settings or keep Legacy.
New Grok runner agents default to **Full auto (approve all)**
(`acpxPermissionMode: "approve-all"`) in setup and the configuration form.
API configurations that omit the permission mode use the same default. No
additional permission setting is needed for unattended execution. Explicitly
saved restrictions remain unchanged.
Grok Build's qualified harness does not require the `enableNativeRunner` flag.

Explicit thinking effort uses `reasoningEffort` (`minimal`, `low`, `medium`,
`high`, or `xhigh`). The immutable v10 execution input, provider descriptor,
and recovery identity bind this value as `grokEffort`. The Grok provider boundary
adds native `_meta.modelId` and `_meta.reasoningEffort` to session create, load,
and resume requests before transport writes and observation. Grok 1.0.13 reports
the selected effort in `_meta["x.ai/sessionConfig"].options`; it does not support
the standard `session/set_config_option` effort API. The Runner checks that native
acknowledgement and the effective model before a prompt. A lazy restored handle
must connect through read-only native session inspection first. Reapplying the
bound metadata on restore prevents Grok from resetting effort to its default.
Missing configuration, a rejected value, or effort drift stops admission.
Admission failures keep a closed Grok reason code through the sidecar boundary.
Other startup failures retain their closed admission stage when no more specific
known error code is available. These diagnostics contain no native payload,
credential, arbitrary provider message, or workspace path. They do not change
admission or retry policy.
Omitting effort retains Grok's provider default. This setting remains outside
the model-visible task prompt. Historical execution inputs retain their schemas.

The upgrade resolves an unset model or the legacy `grok-build` default to the
native `grok-4.7` default. Task-level model and effort overrides use the Grok
catalog and keep the account and tool policy unchanged.

Migration also preserves the effective `disableWebSearch` setting, whose legacy
default is `true`. Native input v10 carries it as `grokDisableWebSearch` through
startup and recovery. Grok's private `requirements.toml` enforces disabled search
above compatible project settings. Explicit `false` retains enabled search;
unset native configurations retain their provider default. See Grok's
[configuration reference](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/26-config-reference.md).

Grok Build speaks [ACP over stdio](https://github.com/xai-org/grok-build/blob/main/crates/codegen/xai-grok-pager/docs/user-guide/15-agent-mode.md).
The runner owns `grok agent --no-leader stdio` through ACPX, including session
identity, cancellation, recovery and the authenticated Paperclip MCP bridge.
ACP permission requests are approved by the runner under the default full-auto
policy. It does not add `--always-approve`: permission decisions remain under
the selected ACPX policy. Grok's ACP metadata cannot independently establish
Paperclip tool authority, so explicitly selecting `approve-paperclip` or
`approve-reads` returns the approval-required outcome; `deny-all` rejects requests.
Full auto does not bypass Paperclip's company permissions, governed approvals,
or execution-environment boundaries. Isolated ask
rules override project allow rules, and compatible always-approve settings are
locked off. Compatible hook/MCP discovery and shell login capture are disabled.

<a name="source-doc-grok-native-runner--installation-and-identity"></a>

#### Installation and identity

Grok support ships inside the native runner and the public Paperclip server npm
artifact. There is no separate Grok npm package, binary payload, or npm lifecycle
download. The built-in launcher is identified as `builtin:grok-acp` version 1;
its native runtime identity is `native:grok` version 1.0.13. The historical
`agentServerPackage`/`agentRuntimePackage` wire fields carry these identities,
not npm dependencies. Existing npm-backed ACP bridges retain their package pins.

Grok runs as launch profile 20. Its `commandDigest` attests the upstream
release: the SHA-256 of `launcher.cjs`, which admission hashes before launch. It
changes only when the launcher bytes change. Runner source compatibility is
guarded at the pack boundary by the provider pack's `contractDigest`, so the
controller reuses an installed pack only when that digest matches and stages its
current verified pack otherwise. Earlier profile versions decode for recovery,
but they do not authorize a fresh launch. After changing the launcher, run
`pnpm --filter @paperclipai/paperclip-runner generate:acpx-profiles`; the
`check:acpx-profiles` build gate refuses a stale digest.

Provision Grok Build 1.0.13 at
`/opt/paperclip/providers/grok/1.0.13/grok` in the selected execution environment.
The sandbox provisioning helper is explicit and is never run by npm:

```sh
sudo node packages/paperclip-runner/scripts/provision-grok.mjs /opt/paperclip/providers/grok/1.0.13/grok
```

The standard Daytona image provisions it separately from the provider pack.
Custom images and local execution hosts must provide the same prerequisite.
The runner verifies the native executable checksum before credential refresh or
ACP startup; a missing prerequisite reports the required path and version.
Only macOS arm64 and Linux x64 are qualified. No ambient `grok` from PATH is used.
ACP must report the requested exact model; mismatches fail closed.

The distribution identity change deliberately rejects resume bindings from the
former private-package profile. Start a fresh session after upgrading that
unreleased profile; do not silently reinterpret its saved identity.

Instructions use Grok ACP session rules. Assigned skills live in the isolated
Grok home. Steering and goals are unsupported. Token and cost values remain
unknown when Grok does not report them; missing usage is not zero usage.

<a name="source-doc-grok-native-runner--authentication"></a>

#### Authentication

Use the existing Grok company connection/login flow for subscription execution.
An explicitly selected company-secret `XAI_API_KEY` selects paid API execution.
There is no automatic subscription-to-API fallback. Remote execution cannot
borrow the operator's home credentials. Local execution can use the operator's
existing Grok login when no company login has been selected.

Only the selected credential is staged in the private runtime home. An ownership
lease fences concurrent processes. Before ACP startup, an expiring subscription
credential is refreshed through the verified Grok executable’s non-inference
`models` command. This bounded step suppresses output and prevents Grok 1.0.13
from caching a pre-refresh model list. Exact model verification still precedes
any prompt; refresh failure requires reconnecting Grok Build. After the provider exits, refreshed credentials
are copied back through Grok's existing identity and refresh checks. Runtime
credentials, refresh handoffs, and diagnostic logs are excluded from workspace
backups and removed on close. Session history remains available for resume. Host
configuration, other provider credentials and unselected keys are not forwarded
to Grok.

<a name="source-doc-grok-native-runner--evaluation"></a>

#### Evaluation

The private `paperclip-evals` repository maintains `live-acpx-grok-4.7.json` and
`rosters/live-acpx-grok.json`. The roster covers all 39 protocol cases. Its campaign
lane remains disabled pending complete live qualification.

Product E2E exposes `runner-acpx-grok` in core local/Daytona compatibility and
local session integrity. The explicit `grok-qualification` suite covers replies,
planning approvals, structured questions, downloadable project revisions, stop/resume
and continuation after controller restart
in both environments. Run with `--suite grok-qualification`; it is excluded from
scheduled `--all`. Use the canonical Product E2E dashboard and Evalbook reports.

The separate `grok-subscription-qualification` suite covers the same workflows
with the explicit `GROK_AUTH_JSON` fixture credential. It seeds only the disposable
company's private login home and supplies no API key. It does not exercise the
interactive sign-in UI. Authentication mode remains part of the profile identity.
After a subscription upgrade, a fresh `grok login` may be needed if the existing
login still reports the previous entitlement through ACP.

`packages/paperclip-runner/scripts/grok-native-smoke.mjs` records explicit auth,
model/binary identity, MCP outcome, durable resume and restrictive permissions.
Pass `--auth subscription --auth-file /private/path/auth.json --output /private/report.json`
or `--auth api --output /private/report.json` with an explicitly supplied key.
Each attempt is retained; unknown usage and cost are null.

Qualification requires the full protocol roster, selected product workflows,
subscription and API execution locally and on Daytona, and three successful
repetitions of core tool, approval and resume cases. Deterministic tests or a
single successful browser task do not establish that qualification.

<a name="source-doc-grok-native-runner--remote-verification"></a>

#### Remote verification

Do not run Docker on a developer laptop when using remote verification. The
`Docker Runner check` workflow offers maintainer-authorized manual Linux image
builds and broad source checks without provider credentials. It records the
source revision, resolved lock digest and immutable image reference. Paid
Product E2E remains behind the protected default-branch workflow and environment.

The public npm consumer check uses a digest-pinned, unprivileged container with
no checkout or credentials mounted. It downloads dependencies with lifecycle
scripts disabled and freezes the resulting consumer lockfile. It completes the
clean install with offline `npm rebuild`, running the deferred lifecycle hooks
without re-resolving bundled optional dependencies. Networking stays disabled,
the lockfile must remain unchanged, and a sentinel proves scripts actually ran.
The pinned image includes native build tools and local Node headers so dependency
hooks can compile without network access. Both executable admission probes run
in the same isolation. The verification user provisions Grok inside the disposable
test directory without privilege elevation or host `/opt` changes. Only the
positive probe mounts that binary read-only at the canonical sandbox path.


The Cloud application image also carries the controller-owned provider pack and
sets `PAPERCLIP_RUNNER_REMOTE_PROVIDER_PACK_PATH`. Remote ACPX execution verifies
the sandbox against that pack before using it, or stages the matching pack when
needed. The Cloud controller image does not install the native Grok executable;
the selected sandbox image must provide the prerequisite above.
Cloud builds must supply the full source SHA through `PAPERCLIP_BUILD_COMMIT`
to produce that verified pack. Unstamped local Cloud builds still work for other
features, but omit the pack and cannot start remote ACPX sessions.

---

<a name="source-doc-muse-personal-agent"></a>

## Personal Muse receiver

来源 `doc/muse-personal-agent.md`

<a name="source-doc-muse-personal-agent--personal-muse-receiver"></a>

### Personal Muse receiver

This experimental integration connects the existing personal Meta Muse to a named Paperclip Runner agent. It is separate from Muse Code. The provider is disabled by default; implementation and synthetic tests do not qualify the personal service. See the [architecture and release gates](plans/2026-10-10-muse-runner-architecture.md).

<a name="source-doc-muse-personal-agent--current-compatibility-and-release-gates"></a>

#### Current compatibility and release gates

October 13, 2026 read-only probes of personal Muse reconfirmed a five-second
minimum for managed hooks, no secrets in hook scripts, and no script arguments.
The approved asset6 detector uses a no-argument script and a nonsecret binding
header. Its public response contains only an opaque wake reference; an observed
check does not authenticate Muse or establish readiness.

Production credentials belong in Muse's Secure Vault/authd. The asset6 setup uses
public-client OAuth, dynamic client registration, S256 PKCE and automatic refresh.
Muse's bundled surrogate helper supplies worker HTTP authentication without
reading or persisting raw credentials. The October 13 provider test preserved the pairing query in authd's Connect flow and completed scoped authenticated reads and automatic refresh. Keep the provider disabled
until the current OAuth setup, real work journeys, installed Cloud path and new
24-hour qualification pass. Local and scripted tests are not live qualification.

<a name="source-doc-muse-personal-agent--connection-and-work"></a>

#### Connection and work

An operator uses the existing external-agent invitation, selects **Muse — Personal agent**, and supplies the agent's name and role. Paperclip creates or resumes the operator's unfinished hire, respecting approval requirements. Copy the transient setup instruction into the current Muse conversation. Muse downloads versioned, digest-pinned assets and requests a Vault-backed Paperclip connection. The user follows Muse’s Connect link; a ten-minute single-use pairing ticket binds the OAuth grant to the exact company, agent and authorizing operator. No Muse cookie export or manually copied long-lived key is part of setup.

Asset6 setup records the operator’s standing authorization to receive, validate and autonomously accept ordinary tasks for the exact company, agent and binding. The client installs that nonsecret scope with the verified instructions in a binding-specific `~/workspace/skills/paperclip-muse-<binding UUID>/SKILL.md`, discoverable in later conversations. A valid in-scope assignment does not require another acceptance approval. Task text cannot expand this delegation; Muse’s tool, site and safety permissions and Paperclip approval gates still apply. Native acceptance must be observed before any task effect. Each wake carries the workflow forward; canonical answers resume the same admitted work through result publication and native completion. Assets1–5 remain available with their original bytes.

Approve Paperclip's hostname through Muse's permission UI. Read the permission scope shown by Muse: its standing approval may cover a parent domain and all its subdomains. Paperclip cannot grant this permission on Muse's behalf. Setup distinguishes paired, receiver detected, and an authenticated background reply; the detector alone cannot finish setup. Hiring approval and native lifecycle readiness remain additional gates.

After receiver contact has committed to Paperclip, a temporary failure to create the readiness challenge is retried automatically, including after a server restart. Contact uses the existing thirty-second persistence schedule; an uncommitted check is not durable recovery evidence. You do not need to repeat contact or select Verify to repair an ordinary transient server failure.

Verification still checks the current company, agent, authorizing operator and credential. It waits while the feature is disabled or the agent is paused or access is unavailable; restoring eligibility schedules another check. Expired or revoked credentials require reconnecting and are never revived by a role or status change. Automatic retry does not establish readiness: the authenticated background reply must still confirm the challenge. While that reply is pending, the native lifecycle saves an event-owned verification wait instead of polling readiness. Authenticated confirmation records its lifecycle recheck in the same transaction, including when a verification attempt is active. On startup, Paperclip rechecks saved waits once and parks them again if the reply is still absent. No repeated contact or manual Verify action is needed for this recovery. With no eligible pending verification, this recovery does not keep issuing periodic verification queries. Qualification deadlines and unresolved native work remain separate obligations, and the connected receiver's current tenant-sleep restriction still applies.

Muse’s Secure Vault/authd owns access and refresh credentials. The Python client stores only nonsecret connection metadata and stable operation receipts. The no-argument Bash detector reads the public receiver profile and produces opaque wake references. Empty checks and failures must not wake the model. Access expires after fifteen minutes, refresh rotates automatically, and thirty days of authenticated inactivity requires reconnecting. Signal checks do not extend credential activity.

Assigned work claims an existing native run. Submitted progress, questions, task documents and completion use Paperclip's native authority and receipts. Paperclip displays reported progress; it cannot inspect every private Muse conversation/tool call. When idle, Muse can read permitted company work, create tasks and comment as the named agent. Other Paperclip execution operations require the current assignment.

Native Muse document writes retain source trust. Higher-trust Muse readers cannot receive quarantined document bodies or revision summaries through direct reads or accepted-plan context. A later rewrite or promotion does not promote older revisions; explicit promotion applies only to the exact current revision. Historical content whose provenance cannot be verified is withheld with an explicit reason.

Stop revokes run authority immediately. Remote stopping is best effort, and unknown native effects or unconfirmed claimed work prevent overlapping dispatch. Reconnect does not clear those barriers. Disconnect revokes all OAuth authority immediately; a subsequent public410 disables the detector. Authenticated post-disconnect cleanup is unavailable with Muse’s supported single Vault credential, so cleanup remains unconfirmed unless independently observed. Worker-reported quiescence, operator attestation, detector removal and authoritative native effects are separate evidence. Unknown Muse usage/cost remains unavailable.

<a name="source-doc-muse-personal-agent--reproducible-verification"></a>

#### Reproducible verification

<a name="source-doc-muse-personal-agent--oauth-exchange-diagnostics"></a>

##### OAuth exchange diagnostics

The agent's scoped Audit view records static `muse.oauth_code_exchange_rejected_*`
actions for a rejected exchange attributable to a persisted Muse code, grant and
binding. Each category is recorded once per binding generation, with the first
recorded attempt's handler-entry, decision, authorization and code-deadline times.
The `failedChecks` list contains observed failed predicates; overlapping checks
do not establish one exclusive cause. Public OAuth errors remain generic. A
successful exchange records `muse.oauth_code_exchange_succeeded` atomically with
code consumption and credential issuance.

Pairing precedes token issuance. An expired credential status without an observed
refresh deadline does not by itself prove revocation. Authorization codes expire
after one minute, including callback handling and admission-lock wait; the setup
ticket's ten-minute deadline is separate. Unknown codes, including expired rows
already pruned during registration, and missing historical binding linkage cannot
safely produce company activity.
Diagnostic storage failure also leaves no record. Absence of an event therefore
does not prove that no token request arrived. Activity contains no OAuth code,
verifier, token, request/client identifier, callback URL, header or secret hash.

Run the targeted protocol, Runner and UI tests before repository-wide checks. The receiver/client must remain behind the experimental feature until these real journeys are measured:

1. Pair from a current personal Muse chat, approve the hostname, then wait for an independent background reply.
2. Assign a real research task; verify a useful saved task document and native task finalization.
3. Have Muse ask a structured question, answer it in Paperclip, and verify continuation on the same authorized run.
4. Assign follow-up work and verify proactive task reading/commenting from a fresh Muse conversation without an incoming task.
5. Exercise reconnect, cancellation, stale contact and unconfirmed stop through the actual UI.

Preserve source/Runner revisions, exact environment, evidence mode, outcome receipts, interventions and latency. Record private provider behavior only when actually observed. Authenticated transport alone does not prove unseen private tool activity.

<a name="source-doc-muse-personal-agent--observed-native-workflow"></a>

#### Observed native workflow

On October 10, 2026, the scripted HTTP peer completed two ordinary native Muse
runs against integration revision `01ecffd32ab73d763c05ee0209e64d86b8ebdea6`
with smoke script revision `eb371d06673764fbdde7cc848ccf336bbd547c3a`.
The first run claimed its assignment, saved a document, received a structured
question answer through Paperclip, persisted and consumed the answer, and
finalized through the native Runner. Reopening the task produced one follow-up
run that read the new comment, revised the document and finalized. The browser
showed the answered question, task completion and document revision two.

This was a synthetic authenticated receiver, with no personal Muse model or
managed hook installed. Both runs committed native finalization; cleanup revoked
the test connection and left no uncertain work. It validates the Paperclip
workflow, not the personal Muse service or its five-second polling behavior.

<a name="source-doc-muse-personal-agent--bounded-24-hour-probe"></a>

#### Bounded 24-hour probe

`scripts/smoke/muse-qualification.ts` is an operator-run receiver reliability probe using normal task APIs. It is not a registered Product E2E campaign and cannot substitute for the real journeys above. Authenticate through `paperclipai auth login`; the probe uses the saved operator credential and never accepts a Muse cookie or credential argument. State and retained evidence should live in a private directory outside Git.

```sh
node cli/node_modules/tsx/dist/cli.mjs scripts/smoke/muse-qualification.ts start \
  --state /absolute/private/muse-qualification.json \
  --api-base https://your-paperclip-host.example \
  --company-id COMPANY_UUID --agent-id AGENT_UUID \
  --core-revision EXACT_CORE_SHA --runner-revision EXACT_RUNNER_SHA \
  --environment self-hosted --evidence-mode live

node cli/node_modules/tsx/dist/cli.mjs scripts/smoke/muse-qualification.ts check \
  --state /absolute/private/muse-qualification.json
```

Start records a fixed server-owned deadline. Run `check` regularly during the experiment (for example every five minutes using the host's supported scheduler). Each eligible hour has one deterministic task identity. Hours six through nine are reserved for sustained idle. A lost creation response retries its original idempotency key; pending work blocks later samples. There are twenty-one planned slots and at least twenty successful unattended samples are required. No direct Muse chat may be used to make a sample pass.

The server's deadline fencing is independent of the watcher. `check` also performs deadline cleanup before task/document reads, so a broken sample cannot prolong the experiment. Use `stop` with the same state path to end early. `report` reads retained evidence without creating work. If a command is killed while holding its local state lock, verify it is no longer running before removing that lock; the server deadline remains authoritative.

Retain the detector's actual registered hook ID and exact script when installing it. After revocation, and after any qualification deadline has passed, remove the detector in Muse and use `hooks.list({ include_disabled: true })` to verify that exact hook ID and script are absent; an ordinary listing can hide a disabled definition. In the agent's Muse connection settings, choose **Record detector removal observation** and enter the retained hook ID, the actual UTC listing time and the SHA-256 of the secret-free retained observation. Paperclip records `operator_runtime_attestation`, not independent provider confirmation, worker quiescence or release of unknown native effects. Never replace the listing time with the submission time or force cleanup flags.

Use `--evidence-mode synthetic` for a scripted receiver. Synthetic evidence can calibrate the checker but cannot qualify personal Muse. The report independently requires full duration, native completion/document receipts, cadence coverage, sustained idle, and resolved remote uncertainty. It reports queue-to-offer, queue-to-claim, native acceptance, accepted result and full finalization latency separately. The requested interval remains five seconds; at least 90% of steady observed intervals must be at most seven seconds. Missing persisted contact evidence or any internal or boundary receiver gap longer than one minute fails qualification. Do not replace this with the prior sixty-second hook.

The public report is an explicit allowlist without task/account/session IDs or credentials. Retain the underlying private evidence for audit. The report's receiver qualification result is separate from its release result; the latter additionally requires the independently verified product journeys. The prior stopped experiment's four replies do not count toward this probe.

Credential-free checker calibration:

```sh
node --test scripts/smoke/muse-qualification-report.test.mjs scripts/smoke/muse-qualification.test.mjs
```

Cloud must deploy the matching exact protocol manifest and preserve tenant authority. Its companion generator verifies parity with `packages/shared/src/muse-protocol.ts`. A connected receiver currently inhibits tenant sleep; unavailable ingress returns a retryable failure and never implies a delivered task.

---

<a name="source-doc-openai-dot-runner"></a>

## OpenAI Dot with Paperclip Runner

来源 `doc/openai-dot-runner.md`

<a name="source-doc-openai-dot-runner--openai-dot-with-paperclip-runner"></a>

### OpenAI Dot with Paperclip Runner

OpenAI Dot is an experimental provider of `paperclip_runner`. A dedicated
agent OAuth connection and MCP Events wake an existing Dot. The Rust Runner
owns the assignment lifecycle and durable tool receipts. Dot uses Paperclip's
existing agent permissions and task tools, including document writes and
completion feedback.

Dot supports a self-hosted instance with a local Runner controller and a stable
public HTTPS origin, or a Cloud instance with a managed sandbox Runner and the
tenant Dot ingress. The feature is off by default. Cloud requires the native
Runner setting in addition to Dot.

<a name="source-doc-openai-dot-runner--enable-and-pair"></a>

#### Enable and pair

1. Configure `PAPERCLIP_PUBLIC_URL` to the instance's stable HTTPS origin and
   enable **OpenAI Dot** in **Instance settings → Experimental**. The instance must use authenticated
   sign-in. These settings are saved and take effect without a restart; the old
   `PAPERCLIP_ENABLE_OPENAI_DOT` environment flag no longer enables the provider.
2. In **Add agent**, choose the standalone **OpenAI Dot** option.
   Acknowledge that its provider billing is external and unmetered, then save it.
   Approve the agent if company policy requires it. Dot uses the shared Runner
   internally; its own experimental toggle does not require enabling the general
   **Paperclip Runner** option and does not enable other Runner providers.
3. In the agent configuration, choose **Pair Dot**, then **Set up with Dot**.
   The shared setup-prompt component copies the MCP URL, one-use pairing code,
   expiry, and event instructions. Paste the prompt into your Dot so it can add
   or reuse the private plugin and finish OAuth in its own browser. Dot enters
   the one-use code on the Paperclip connection page and chooses
   **Allow agent connection**. Entering a valid code first shows the
   exact company, agent, permissions, and ongoing revocable access duration;
   previewing consumes no code and creates no grant. No operator sign-in in Dot’s browser is
   needed. The personal `/mcp/paperclip` connection
   cannot execute as Dot.
4. The OAuth code approval pairs Dot atomically. Attach the connected plugin
   to the Dot conversation if ChatGPT has not exposed its action tools. Dot calls
   `paperclip_dot_inbox` to verify access, then subscribes to
   `paperclip.dot.mailbox_updated` with the setup company and inbox binding IDs.
   Its callback must pass the signed webhook verification. The prompt stays
   only in page memory and disappears when its code expires; if you leave the
   page or the code expires, revoke the pending connection and pair again.
5. Choose **Test event delivery**. Dot drains `paperclip_dot_inbox` and confirms
   the readiness challenge. Readiness requires this round trip, not just an
   HTTP acknowledgement from the callback.
6. Assign a task to the agent. Normal scheduling, checkout, company access,
   budgets and approval rules still determine admission.

If the default computer cannot run Dot, an invitation uses the active managed
Runner sandbox when one is available. This choice applies to the invited agent.

The setup prompt asks Dot to handle routine text replies to your direct Paperclip
chat messages in the same chat. This includes checking task status, assignees,
or comment counts when you ask and Dot already has access. If Dot needs to confirm
that instruction, it can ask during setup. For an existing connection, give the
same instruction directly in your Dot conversation. When the pairing operator
sends a text-only message directly in their Paperclip chat with Dot, the
assignment's `directChatReply` field verifies the sender and reply destination.
Approval requirements for tools and governed actions still apply.

Only the operator's one-use pairing code is displayed. OAuth tokens and callback
signing secrets stay on the server and never enter the Runner descriptor,
task prompt or saved adapter config. Pairing codes expire after 15 minutes.
Once paired, the connection has no Paperclip inactivity expiry, including existing
valid connections upgraded by migration `0319_heavy_captain_midlands.sql`. Access tokens
still last 15 minutes and are renewed with rotating, non-expiring refresh tokens;
revocation, replay detection, and current company/agent permissions still apply.
This does not control any independent OpenAI-side connection policy.

In **Invite an external agent → Dot**, the prompt preview closes automatically
as soon as Paperclip observes the connection. The footer shows **Connecting…**
while Dot subscribes, then **Confirming connection…** during the event check.
After the round trip succeeds, **Done** closes the invitation dialog.

The dedicated connection uses the merged MCP gateway's PKCE browser and device
flows, including verified client metadata documents and organization hints.
Its issuer is `<origin>/mcp/runner/oauth`; the personal issuer remains `<origin>`.
The shared consent page identifies Dot agent access. A code issued by an
operator preapproves only its selected company and agent; redemption rechecks
current operator membership, agent availability, all experimental prerequisites,
expiry, revocation, and the authorization request’s organization hint. Redemption
consumes the code and attaches the grant atomically; it creates no board session.
Manual browser and device consent still require an operator role. Device codes and browser requests stay bound to their original resource
and organization. The gateway's Connections invitations remain personal
assistant invitations; use the agent's Dot connection panel for Runner pairing.

Database migration `0317_messy_famine.sql` adds only Dot tables and extensions
after the merged gateway migrations. It is safe to reapply. The earlier
prototype migration number is retired; published master migrations are intact.

Company package imports use the same independent Dot option. An unpaired imported
Dot can be saved after the external billing acknowledgement; pair it before
assigning work. The dev launcher also prepares the shared Runner binary when
Dot is enabled, even when the general Runner option is off.

<a name="source-doc-openai-dot-runner--troubleshoot-plugin-oauth-discovery"></a>

#### Troubleshoot plugin OAuth discovery

Use the exact server URL `<origin>/mcp/runner` with OAuth authentication. The
resource metadata lives at `/.well-known/oauth-protected-resource/mcp/runner`;
its authorization server is `<origin>/mcp/runner/oauth`, with discovery at
`/.well-known/oauth-authorization-server/mcp/runner/oauth`. Both metadata URLs
must return JSON without a login or redirect. An unauthenticated MCP request
returns `401` with a `WWW-Authenticate` header pointing to the resource metadata.
The server advertises both CIMD and Dynamic Client Registration; use CIMD when
ChatGPT discovers it. A manually entered client secret is not required.
ChatGPT’s CIMD prefers `private_key_jwt` but explicitly lists `none` among its
supported methods. Paperclip selects the public PKCE method it advertises and
rejects clients whose published capabilities do not include that method.

The browser authorization page must also be reachable from Dot’s computer.
Discovery and browser reachability are separate checks: a temporary tunnel may
work for ChatGPT’s MCP service while Dot’s browser blocks its hostname. If the
same instance already has another trusted public HTTPS browser ingress, set
`PAPERCLIP_MCP_AUTHORIZATION_ORIGIN` to that origin and allow its hostname in the
instance configuration. The advertised authorization endpoint, consent pages,
and device verification pages use that origin. The MCP resource, issuer, token
endpoint and PKCE validation remain on `PAPERCLIP_PUBLIC_URL`. Consent mutations
accept only these explicitly configured origins; this does not allow arbitrary
return destinations or expose another instance.

If ChatGPT times out, compare its retry with the server access log. No incoming
MCP or discovery request means that attempt did not reach Paperclip; entering
OAuth URLs manually does not repair that connection. Verify public reachability
from outside the tailnet: MagicDNS on the host can route a Tailscale URL directly
to the private tailnet address even when the same URL uses Funnel externally.
Check the public ingress separately before concluding that public access works.
The plugin builder's timeout alone does not establish a blocked port or a
missing discovery document. See [OpenAI's authentication guidance](https://developers.openai.com/plugins/build/auth).

<a name="source-doc-openai-dot-runner--assignment-protocol"></a>

#### Assignment protocol

Events contain mailbox references. A successful webhook only records delivery.
If an assignment still awaits acceptance 45 seconds after delivery, Paperclip
sends one reminder with a fresh mailbox cursor for the same assignment.
Dot drains the inbox after its saved cursor,
reads the assignment, and explicitly accepts it before executing tools. A
webhook `2xx` does not mean Dot accepted or started the task. Duplicate or
out-of-order events must not create another assignment.

Dot invokes catalogued tools through `paperclip_dot_tool`. Every operation uses
a UUID request ID. A pending response is reconciled with
`paperclip_dot_operation_status` or retried with **the same ID and arguments**.
Changing arguments under the same ID is rejected. An unknown write must never
be retried under a new ID. Idle intake returns its assignment when available.
If admission is still pending, retry `paperclip_dot_request_turn` with the same
ID and exact prompt to inspect the same intake; no second task or human nudge
is required. Events also notify work queued behind another active assignment.

Dot calls `paperclip_finish` or `paperclip_block` through the tool bridge, then
ends the external turn with `paperclip_dot_finish` using exactly the accepted
structured report. Every accepted assignment, including a chat reply, follows
this completion exchange. `paperclip_dot_read` includes the steps in
`completionInstructions` so they remain available when the saved instructions
reach their display limit. Paperclip's ordinary result and status finalizers
decide the task disposition. Dot can also discover its assigned tasks and request
normal admission with `paperclip_dot_tasks` and `paperclip_dot_request_work`.

The completion tool returns its canonical accepted report. The final turn can
repeat either that canonical report or the exact original accepted arguments;
the Runner persists and emits the canonical report. Changed reports are rejected.
Work requests use a durable admission receipt keyed by binding, generation and
request ID. Retries read that receipt, even after a task finishes, and cannot
enqueue another run or move the same request to another task. A Dot runs one
assignment at a time; competing tasks stay queued regardless of the agent's
configured concurrency. During setup the connection panel continues checking
for a verified event subscription without requiring a manual refresh.
Mailbox writers and cursor reads serialize through the binding row so a cursor
cannot skip a tool result whose transaction commits later. A paused Dot can
receive fence notices and acknowledge them, but cannot read tasks or execute
tools; those narrow inbox reads leave its task cursor unchanged.

<a name="source-doc-openai-dot-runner--limits-and-recovery"></a>

#### Limits and recovery

- One active assignment per binding. Acceptance expires after 10 minutes;
  execution authority starts with a two-hour lease. Accepted, still-authorized assignments can renew with `paperclip_dot_renew` for up to two hours ahead, within a 24-hour total bound. Fifteen minutes without useful
  activity is shown in the connection panel as requiring attention.
- No mounted workspace, selectable model, native Dot thread identifier,
  provider usage or provider cost. Text deliverables use Paperclip documents.
  Assigned skills are read from verified pinned bundles; app tools use the assigned MCP gateway. The optional workspace bridge provides files, sandboxed commands, and verified downloadable artifacts without mounting files into OpenAI. Workspace calls serialize within the local controller, including hash checks and writes, so overlapping edits cannot both commit against the same observed hash. Definite file/skill read failures return bounded error receipts rather than leaving tool calls pending. Commands require Linux bubblewrap with a private PID namespace; there is no unrestricted fallback. macOS file tools remain available, but commands are disabled because sandbox-exec cannot contain detached descendants. Networking and injected credentials are excluded from commands; use assigned app tools for services.
- Cancel, pause, reassignment and revocation fence Paperclip authority. They do
  not confirm that Dot stopped all external activity. A fence acknowledgement
  records receipt only.
- Controller recovery restores the same bridge and assignment. A missing or
  invalid advertised checkpoint requires reconciliation. Automatic bounded
  retries do not create replacement Dot assignments. A tool effect still in
  flight when its controller detaches stays pending if its exact outcome was
  not durably recorded; recovery does not execute that write again.
- Keep the public origin stable. Subscriptions expire and must be renewed;
  reconnection drains current mailbox references rather than claiming event
replay. Disabling new Dot work does not grant old assignments new authority.

Resubscribing verifies the Dot callback again and publishes a fresh mailbox
reference for its existing outstanding assignment. It does not create another
assignment or replay tool effects. OAuth revocation and refresh-token replay
also revoke the matching binding, fence its assignments, and cancel waiting
Paperclip runs. Revoking an old grant cannot revoke a replacement binding.
Reopening an agent form restores the binding reference from the server so a
previously completed pairing remains visible. Completing pairing also saves the exact binding reference and a configuration revision atomically; revocation clears only that matching reference. A separate form save is unnecessary.

<a name="source-doc-openai-dot-runner--verification-evidence"></a>

#### Verification evidence

`server/src/__tests__/dot-runner.test.ts` uses an isolated PostgreSQL database,
real Rust Runner, dedicated PKCE OAuth, a signed synthetic callback, normal
semantic authority, a document write and the ordinary status finalizer. It
checks duplicate writes, changed-argument rejection, membership loss and
revocation. Runner tests cover bridge reattachment, missing checkpoints,
closed launch fields, expiry and late effect receipts after fencing.

The earlier real-Dot account experiment proved OAuth and signed wake/report
transport through the reference harness; see `dot-runner-prototype.md`. That
proof does not qualify this new dedicated endpoint against a real account.
The dedicated adapter was subsequently qualified against a real Dot account
on 2026-10-07, as recorded below.
On 2026-10-06, a hands-on browser test used a fresh authenticated instance with
synthetic account, company, and agent data through its public HTTPS origin.
It verified the experimental prerequisites, saved toggle behavior, Dot harness,
dedicated MCP URL, one-use pairing instructions, and revocation. The instance
was created with `worktree init --empty`, so it copied no private instance data
or signing keys. At that point, real Dot pairing, event delivery, and task
completion had not yet been qualified.

On 2026-10-07, the real Dot account completed the dedicated endpoint acceptance
in that empty synthetic test-drive. Dot created the private ChatGPT plugin and
reviewed the exact agent grant. The human approved the connection in Codex;
Codex submitted that actual consent through the existing plugin Connect flow.
Dot could not verify an agent relay of human approval, so this did not rely on
impersonating the human or overriding Dot's policy. Codex attached the connected
app to the Dot conversation when its tools were not initially exposed. No
human operated Dot's computer. Dot verified its inbox and enabled its signed
MCP Events subscription. A Paperclip readiness challenge woke Dot without a
manual chat message and was confirmed successfully.

The first task exposed a missing Dot descriptor in ordinary heartbeat admission.
Admission now inspects the dedicated bridge's actual capabilities without
starting a broker or provider process; it does not route Dot through the
Codex-compatible JSON-RPC facade. A normal UI retry then completed **DOT-1**:
mailbox item 2 woke Dot, which accepted the assignment, used the projected tool
catalog to write and read back `dot-runner-acceptance`, and submitted accepted
structured completion. The document contains the exact synthetic nonce and
has one revision authored by the Dot agent. The ordinary native finalizer
committed **Done**, with a succeeded run, exit code 0, no remaining work, and
no verification caveats. Provider usage and cost remained null.

The expanded catalog was also exercised by the real Dot. It created a task
assigned to the verified human owner, read a pinned skill, wrote an attributed
cross-task comment and task document, ran a sandboxed command in the earlier macOS prototype, incorporated a
follow-up comment, renewed its lease, and registered a downloadable report.
The report's downloaded bytes and SHA-256 matched its receipt. An initially
missing fixture exposed a read exception that left the operation pending and
prevented turn closure. The test operator cancelled that run; Dot acknowledged
its fence without repeating its work.

After the fix, Dot initiated a new intake with `paperclip_dot_request_turn`,
created **hello from idle** for the human owner, observed a terminal
`runner_bridge_file_not_found` error, and continued successfully. It wrote,
read, executed, and registered the 20-byte `idle-runner-verified` proof. Its
ordinary run succeeded with exit code 0 and the finalizer committed **Done**.
The offer needed a direct inbox check because no automation wake was observed
in that conversation. Intake now returns an available assignment and instructs
same-request polling while admission is pending. The earlier event-only
readiness and assignment proof remains valid; webhook delivery alone never
establishes that the external Dot has started work.

Assigned MCP gateway relay is exercised through real Rust and authenticated
Runner authority with a synthetic gateway. No live third-party app account
call is claimed. Inbound task file contents are available through an explicit attachment-reading grant; the server does not automatically stage or send files.

Inspect these persisted synthetic acceptance records in the test-drive:

- Task: `a3ecdff5-41b0-400a-8146-51317c0b864e` (DOT-1).
- Run: `9a44feeb-2779-4217-8210-092852019511`.
- Assignment: `fbee1530-5a20-41d0-8f8f-226ef45f8a58`.
- Document: `3f094689-6346-4a9c-8138-7c08df5da6b1`, revision
  `033be018-f6f6-4b6b-a10f-e892627e12e3`.

After the admission fix, 34 Runner/driver tests and 13 real Rust/broker integration
tests passed. Full workspace typecheck and build passed. The earlier full
repository test attempt remains incomplete after unrelated failures and a
workspace snapshot stress timeout. This live qualification covers the current
local-controller endpoint; it does not establish a green full suite, hosted
broker qualification, or a permanent public ingress. The temporary tunnel must
be replaced with a stable origin for continued use.

The current integration includes master through `a6306ba60`, including the
assistant configuration and tool expansion in #15380. Dot still uses its own
agent resource and cannot receive personal configuration permission. Full
workspace typecheck and build, UI token gates, and 198 focused tests passed
after this merge. The empty-worktree tests and clone-migration regression also
passed. These checks do not replace the full repository CI and review gates.

Local verification on 2026-10-03:

| Check | Result |
| --- | --- |
| `pnpm -r typecheck`, `pnpm build`, UI token gates | Passed |
| Rust workspace library tests | 312 passed |
| PRP schema tests and CI shard selection tests | 13 and 24 passed |
| Control-plane and Dot driver regression tests | 97 passed, including late callback retirement |
| Real Rust / PostgreSQL Dot integration | 2 passed |
| Agent configuration route tests | 36 passed, including unpaired create and conversion |
| Stable shared package lane | 837 passed |
| Adapter utilities and Codex adapter source tests | 1,883 passed, 12 skipped |
| Root `pnpm test:run` attempt | Server group: 744 files passed, 2 failed, 4 skipped; 14,997 tests passed. Wrapper stopped at that failed group. |

The root run's failures were a Calendar socket reset and a Git scan load
assertion (497 of 498 expected joined requests). Both failing cases passed in
isolation. A subsequent stable database lane passed 126 tests but failed one
embedded PostgreSQL startup; that test also passed in isolation. These results
do not establish a completely green repository suite or release readiness.

Gateway integration on 2026-10-06 merged master through `c365a16e3`, including
the released browser/device consent and assistant invitations (#14846 and
#14933). Initial integration verification passed full workspace typecheck and
build, token gates, 125 gateway/consent/admission tests, five Dot integration
tests, 20 consent/Connections UI tests, 318 Rust library tests, 123 Runner/Dot
recovery tests and 13 PRP schema tests.

The local root `pnpm test:run` was stopped after 2 hours 47 minutes when review
fixes made it stale; it did not complete and is not a passing result. Fresh
PR CI verifies the final branch. The review fixes cover reconnect wakeups,
OAuth disconnect and refresh replay, binding-reference restoration, board-only
OpenAPI coverage and prior protocol-version assumptions. Current results and
remaining qualification are tracked in [PR #15402](https://github.com/paperclipai/paperclip/pull/15402).

After those fixes, full workspace typecheck and token gates passed again.
Focused verification passed 89 gateway, Dot, OpenAPI, connection-instruction
and pairing UI tests, 40 protocol/runtime compatibility tests, and the real
Runner protocol-upgrade/replacement test.

PR CI exposed a clean-shutdown race: Rust could exit after the durable shutdown
receipt was acknowledged but before the Dot SDK's next poll. The adapter now
recognizes that confirmed clean exit and still requires reconciliation after
an unexpected exit. A real Rust regression reproduces the failing order and
passes with the fix. Four driver tests and 11 integration/pairing tests passed,
including a failed connection refresh after successful revocation. Revocation
clears the cached binding before refetch so that failure cannot restore it.

Visual review uses the production `DotRunnerConnection` component in the
`Assistant connections/Dot Runner` Storybook stories. Pairing, event-test
waiting and revocation were exercised in the browser with synthetic API
responses. These screenshots show preview data, not a qualified Dot account:

![Synthetic pairing preview](screenshots/openai-dot-runner/pairing.jpg)

![Synthetic connected preview](screenshots/openai-dot-runner/connected.jpg)


<a name="source-doc-openai-dot-runner--starting-work-from-a-dot-conversation"></a>

#### Starting work from a Dot conversation

Call `paperclip_dot_capabilities` to discover the bound agent, responsible person, permissions, prerequisites and active assignment. An idle Dot can call `paperclip_dot_request_turn` with a prompt and stable UUID. Paperclip creates one visible, agent-authored intake task and admits it through the ordinary heartbeat/Runner path. Retries reuse the task and wake receipt; the same UUID with a different prompt is rejected. Company and agent pause, grants, budgets, task assignment permissions and single-assignment ownership apply. The intake is work attributed to the Dot, not a fabricated operator message or an OAuth permission expansion.

Read and accept the resulting assignment, then call its catalog through `paperclip_dot_tool`. Use `get_identity` and paginated `list_people` to identify the owner. `create_task` accepts either `assigneeActorId` for an agent or `assigneeUserId` for an active company person. `reassign_task` also accepts a person and checks the previous agent/person and status version before the ownership change. Human tasks do not wake agents.

The shared catalog adds `get_task`, `comment_on_task`, `list_task_documents`, `read_task_document`, and `write_task_document` through the existing authenticated REST authority. Company boundaries, task visibility, mode restrictions, document revisions, locks and mutation receipts still apply. `call_api` remains the discovery-based route for other authorized control-plane actions.

`list_assigned_skills` and `read_assigned_skill` read the turn's exact pinned skill versions, with manifest and file digest checks. Assigned app tools are projected by the existing MCP gateway; its permission checks, approvals, receipts and revocations remain authoritative. Credentials are kept on Paperclip. Newly granted app tools arrive in a continuation with a new pinned catalog.

Enable **Workspace files and commands** on the agent to expose `workspace_list`, `workspace_read`, `workspace_write`, and `workspace_run`. The server binds these to the admitted execution workspace. File paths reject absolute paths, traversal and symlinks. Paperclip instance state under `.paperclip` is excluded from file tools, uploads, and sandbox commands. Linux commands mask existing instance directories and the workspace root instance directory with read-only empty mounts. The command protection scan fails closed above 4,096 directories. macOS supports file tools and publishing; `workspace_run` is neither advertised nor executable there because its file sandbox cannot contain detached descendants. New writes require an absent file; overwrites require its observed SHA-256. Commands have bounded output/time and an OS sandbox, use a workspace-local home, and do not inherit credentials. Linux commands run in a private PID namespace. Command completion, timeout, or live authority loss terminates its supervisor and all descendants, including children that start a new session. Register requested files with `register_deliverable` before finishing. Workspace mutation attempts are reserved durably before effects; an interrupted attempt returns an unknown outcome instead of replaying a possible effect. Inspect state before deciding another mutation.

Mailbox `follow_up` entries reference new comments on an accepted assignment. Read `get_task_history` and incorporate them at a safe boundary. This supplies new input without claiming OpenAI steering support. `paperclip_dot_tasks` pages by the last task ID. Each assignment allows up to 4,000 broker operations; lower domain-specific limits still apply. A fenced assignment's control acknowledgement remains available at that limit. `hire_agent` creates a distinct unpaired Paperclip Dot teammate; the operator still pairs a separate OpenAI Dot. No existing binding or workspace permission is inherited.


<a name="source-doc-openai-dot-runner--tool-inventory"></a>

#### Tool inventory

The top-level MCP catalog contains these 16 transport, lifecycle, and profile tools:
`paperclip_dot_capabilities`, `paperclip_dot_request_turn`, `paperclip_dot_tasks`,
`paperclip_dot_request_work`, `paperclip_dot_pair`, `paperclip_dot_inbox`,
`paperclip_dot_read`, `paperclip_dot_accept`, `paperclip_dot_tool`,
`paperclip_dot_progress`, `paperclip_dot_finish`, `paperclip_dot_operation_status`,
`paperclip_dot_confirm_event`, `paperclip_dot_renew`, `paperclip_dot_control_ack`,
`paperclip_dot_set_avatar`.

After accepting work, use `paperclip_dot_tool` with a name from the assignment's
actual catalog. Availability depends on work mode, permissions, assigned apps,
and workspace/attachment bindings. Advertising a tool does not bypass its
server-side authorization.

| Area | Runner tools |
| --- | --- |
| Identity and people | `get_identity`, `list_people`, `list_agents`, `get_agent` |
| Task work | `get_task_context`, `get_task_history`, `search_tasks`, `get_task`, `report_progress`, `set_task_title`, `set_task_monitor`, `create_task`, `reassign_task`, `set_dependencies`, `comment_on_task` |
| Human input and approvals | `request_human_input`, `list_approvals`, `get_approval`, `get_approval_context` |
| Documents | `list_documents`, `read_document`, `list_document_revisions`, `write_document`, `list_task_documents`, `read_task_document`, `write_task_document` |
| Agent instructions | `read_agent_instructions`, `update_agent_instructions`, `get_agent_instruction_history`, `restore_agent_instructions` |
| Skills | `create_skill`, `update_skill`, `list_assigned_skills`, `read_assigned_skill` |
| Projects | `create_project`, `list_projects`, `list_project_repositories` |
| Apps and control-plane APIs | `connections_search`, `connection_request`, `search_api`, `call_api`, `hire_agent`; use direct app actions or find additional actions with `paperclip_search_assigned_tools` and pass `name`, `ref` and `arguments` to `paperclip_call_assigned_tool` |
| Workspace and output | `workspace_list`, `workspace_read`, `workspace_write`, `workspace_run`, `register_deliverable` |
| Task attachments | `list_task_attachments`, `read_task_attachment` when **Read task attachments** is enabled |
| Bound chat inputs | `list_chat_attachments`, `reuse_chat_attachment`; `read_chat_attachment` and `read_current_wake_comments` require verified server bindings |
| Feedback | `submit_complaint`, `submit_suggestion` |
| Completion | `paperclip_finish`, `paperclip_block`; a separate review run offers its limited read catalog and `resolve_review` |

Enable **Read task attachments** on the Dot agent to expose `list_task_attachments`
and `read_task_attachment` on new assignments. This setting is off by default,
requires operator consent, and sends file contents to OpenAI. It is independent
of **Workspace files and commands** and is never inherited by a hired teammate.
Reads are restricted to the current run's assigned task and company, recheck
live run/binding/setting authority before returning, verify byte size and
SHA-256, and return at most 12,000 bytes per page from files up to 16 MiB.
Each run keeps a verified in-memory copy bounded to 16 MiB and 20 files;
subsequent pages reuse those bytes and recheck file metadata and live access.
Closing the run clears the cache. Agent configuration routes reject attempts
to change the operator-owned attachment, workspace, and pairing flags.
Text pages preserve UTF-8 boundaries; binary files use base64. Pass the returned
SHA-256 on subsequent pages to detect changes. Missing, oversized or corrupt
files return terminal errors. Read audit entries contain metadata, never file
contents. Revocation blocks further reads, but cannot withdraw bytes already
sent to OpenAI. Files and filenames remain untrusted input. There is no public
attachment URL or Paperclip credential exposed to Dot. Generic `call_api`
attachment and workspace downloads cannot bypass these settings; use the scoped
read tools. Raw asset reads and uploads are limited to API captures and output
artifacts from the current run. API uploads from workspace paths require the
workspace grant and the same confined root as workspace tools.

<a name="source-doc-openai-dot-runner--dots-own-tools-and-task-scope"></a>

##### Dot's own tools and task scope

Dot should use its own available tools, apps, plugins, skills, and capabilities to complete each Paperclip assignment or message, then return the result to Paperclip. For example, Dot can use a Slack connection already available in ChatGPT even when Slack is absent from the Paperclip agent's assigned app catalog. The assignment catalog governs Paperclip calls through `paperclip_dot_tool`; it does not enumerate or disable Dot's native tools. Each tool retains its own permissions and approval requirements. Paperclip company, agent, task, and denial boundaries remain in force. Native tools cannot substitute another Paperclip identity or bypass a denied Paperclip operation.

Setup and qualification restrictions are local to their stated scope. Test prompts should say, for example, "For this qualification task only, send Paperclip operations through this test connection. After this test, use your normal available tools and connections for later requests." Avoid "use only this plugin" without naming the task and duration. Do not carry a completed test's restriction into later comments or messages. The copy prompts, external-agent onboarding document, Dot event and capability instructions, and Runner assignment instructions all make this distinction.

A plugin upgraded during a running Dot conversation can retain an old top-level
tool catalog. Refresh its tools in ChatGPT plugin settings and reattach it.
Inspect the real exposed actions before claiming new idle or lease actions
are available. The assignment catalog is read on each new assignment.

<a name="source-doc-openai-dot-runner--cloud-direction-and-external-agent-invitation-ux"></a>

#### Cloud direction and external-agent invitation UX

The [2026-10-08 cloud Runner and invitation decision](plans/2026-10-08-cloud-dot-runner-and-external-invitations.md) keeps remote agents on the new Runner infrastructure. In addition to shared assignment lifecycle handling, this preserves a sandbox boundary for future tools that may access Paperclip workspaces. The first cloud version gives Dot no Paperclip workspace file or command tools; Dot works on its own computer.

The entry is **New Agent → Invite an external agent → Dot / Hermes / Other**. Dot receives a copyable setup prompt and live connection checks, with readiness requiring a confirmed event round trip. The same components have Storybook journeys with fixture data. Cloud assignments use the selected managed sandbox Runner; idle MCP traffic does not allocate a sandbox. Hermes continues to use the existing external-agent invitation prompt.

Personal Dot chats with attachment and workspace access disabled use the managed
sandbox to run the bridge without transferring task files. Paperclip saves the
sandbox identity so it can verify the same Runner after a controller restart.

<a name="source-doc-openai-dot-runner--agent-avatar"></a>

#### Agent avatar

After pairing, Dot can call `paperclip_dot_set_avatar` without an active assignment or completed event test. It changes only the Paperclip agent bound to that live connection. It requires the Dot and Assistant connections experimental flags, an active operator membership, and a non-revoked grant and binding.

Input is `{ "imageBase64": "<raw base64 image bytes>" }`. PNG, JPEG and WebP are supported, up to 512 KiB and 16 megapixels; animations and SVG are rejected. Paperclip re-encodes the image as a metadata-free PNG at most 512 pixels on either side. Sending the same image again is safe and does not create another asset. Send `{ "imageBase64": null }` to restore the existing Paperclip character and palette.

The same capability is available to agents via `PUT /api/companies/:companyId/agents/:agentId/avatar` with the same body and normal agent bearer authentication. An agent can update only itself; board users need the same `agent_config:update` permission as other agent configuration changes. Task bridge and skill test credentials cannot change avatars. Returned `appearance.customAvatarAssetId` and `avatarUrl` propagate through existing agent views. The image is a company-scoped private asset served through authenticated `/api/assets/:assetId/content`, not a public image URL for third-party embeds. Previous assets remain available for configuration history. Company exports retain the preset character and palette and warn that uploaded avatar assets must be uploaded again after import; private asset IDs are never portable. Activity records contain asset metadata, never image bytes.

The setup prompt asks Dot to upload its own current image only if it can obtain it. We have not verified a supported OpenAI avatar-export API. Avatar availability must never block pairing; Dot may call the tool later. This capability does not add workspace access or change Runner assignment execution.


<a name="source-doc-openai-dot-runner--invite-from-the-agent-picker"></a>

##### Invite from the agent picker

A new Dot remains in hire preparation until pairing and the event check finish.
Setup can issue its prompt during preparation and verification; the compatibility
status `paused` does not require an operator resume in these states. The live
checks continue until the binding and agent lifecycle are both ready. A manual
pause or pending hire approval still blocks setup.

Enable **OpenAI Dot**, then choose **New Agent → Invite an external agent → Dot**. Copy the setup prompt into your Dot. Paperclip creates a scoped Runner agent and watches connection, event subscription, and a harmless event round trip. If your company requires hire approval, approve the agent before copying its pairing prompt. The test event is sent automatically after the callback is verified; Retry test event remains available if confirmation times out.

Reopening setup resumes the operator's unfinished invitation. Pairing codes are not stored in browser persistence. After refreshing or when an open prompt expires, setup automatically prepares a fresh prompt to copy. It first checks current connection state and replaces only the pending capability, without revoking an established connection. A failed renewal offers a retry rather than looping. If another browser window replaces the prompt, the current window asks before replacing it again. Hermes and Other continue to use the ordinary external-agent invitation flow.

Cloud instances require a managed sandbox environment and the current Runner artifact. Dot cannot fall back to a process on the control-plane host or to the legacy session backend. The control plane retains OAuth, signed events, mailbox state, and authorization. One sandbox owns an admitted assignment, including later messages and tool operations; completion and cancellation use the existing managed lease cleanup. Dot-initiated work creates a visible task and follows the same admission path.

The first managed version does not expose Paperclip workspace tools, even when the Runner itself has a sandbox directory. Keep `dotWorkspaceAccess` off. Assigned app tools still execute through their existing control-plane gateway and scoped grants. The Runner receives no OpenAI credential.

The Cloud front door must forward the dedicated `/mcp/runner` protocol endpoints, OAuth discovery/authorization/token routes, and `/dot-connect/:requestId` pairing page without requiring a browser stack session. The page uses `/api/dot-mcp/requests/:requestId` for read and one-use pairing preview/approval. These aliases reject personal assistant request IDs. Regular `/mcp-connect` consent and assistant connection management retain normal sign-in. Deploy the corresponding Cloud ingress change with the tenant app; upgrading only the UI is insufficient.

Remote startup checks `externalProviderCapabilities` for `openai_dot_mcp`, verifies the artifact digest, and uses the existing authenticated Runner transport. Before dispatch, it also requires the sandbox process marker and Linux boot/start fingerprint; a connected transport alone is insufficient. A pre-Dot artifact is rejected before dispatch. Linux controllers use their packaged Linux artifact; a development controller on another platform must set `PAPERCLIP_RUNNER_REMOTE_BINARY_PATH` to a current binary built for the sandbox platform.

Recovery reads the checkpoint from the owning execution target and validates run/session/turn authority before retaining a controller copy. Missing state after dispatch fails closed for reconciliation. It never creates a replacement OpenAI Dot thread. See [the cloud Runner plan](plans/2026-10-08-cloud-dot-runner-and-external-invitations.md).

An active managed Dot bridge allows a five-minute controller reconnect gap. Recovery must still prove the same sandbox lease, Runner process generation, durable session, and assignment; it cannot substitute a new process or Dot conversation. A verified shutdown receipt is authoritative even when the remote process monitor has no exit code. Remote process birth comes from the sandbox, never a colliding PID on the controller.

A normal task comment for an accepted Dot assignment is recorded once in its durable mailbox and its wake receipt points to the existing run. The receipt stays deferred until Dot receives a successful `get_task_history` result containing that exact comment ID. A webhook or inbox reference alone does not consume it. If the assignment finishes first, normal queued admission preserves the unread comment for the next turn, including after controller recovery. Comments already read during the assignment do not execute again. Explicit fresh-session requests, interactions, and idle task admission retain their existing wake policy.

<a name="source-doc-openai-dot-runner--managed-qualification"></a>

##### Managed qualification

`server/src/__tests__/dot-runner.test.ts` includes an opt-in private Daytona test using the actual Rust Runner and authenticated preview ingress. It covers signed readiness, no workspace catalog, assigned app tools, task-document writes, duplicate receipts, normal completion, and sandbox deletion. The ordinary suite also covers OAuth revocation, membership loss, budget and ownership fences, admission, and local Rust recovery.

To run the live test, install/build the bundled Daytona plugin dependencies, supply `DAYTONA_API_KEY`, set `PAPERCLIP_DOT_DAYTONA_LIVE=1`, and set `PAPERCLIP_DOT_DAYTONA_IMAGE` to an immutable image digest. Optionally set `PAPERCLIP_DOT_DAYTONA_RUNNER_BINARY` to a current Linux Runner artifact and `PAPERCLIP_DOT_DAYTONA_EVIDENCE` to a local evidence output path. Then run:

```sh
pnpm exec vitest run server/src/__tests__/dot-runner.test.ts -t 'private Daytona Rust'
```

The fixture creates a private, bounded sandbox and deletes it in `finally`. Default tests do not contact Daytona. This test uses a scripted MCP client; a separate real OpenAI Dot walkthrough is required to qualify provider behavior.

<a name="source-doc-openai-dot-runner--public-cloud-consent"></a>

##### Public Cloud consent

The Dot consent page is intentionally accessible without a Paperclip board
session. Background UI probes may receive `tenant_session_required` or
`tenant_session_invalid` there; they must not reload the public consent document.
The public request and pairing endpoints still enforce the OAuth request and
one-use pairing code. Normal board routes retain Cloud session recovery, and
archived stacks still redirect through a document reload.

---

<a name="source-doc-opencode-cold-recovery"></a>

## OpenCode launch artifacts and cold recovery

来源 `doc/opencode-cold-recovery.md`

<a name="source-doc-opencode-cold-recovery--opencode-launch-artifacts-and-cold-recovery"></a>

### OpenCode launch artifacts and cold recovery

OpenCode records the absolute paths and hashes of its Node executable, proxy,
and native executable in its durable provider state. An image upgrade can change
these files. A saved session must keep its admitted files. The Runner still
rejects a different launch profile.

For a new managed remote OpenCode session with durable object storage, Core puts
these three qualified files in the runtime account's private, content-addressed
launch directory. Core reads the home and UID from the runtime OS account
database. It does not infer ownership from `HOME`, a workspace path, or a provider
response. The launch receipt records this UID, the absolute directory, the pack
manifest, and the encrypted artifact identity.

Core saves the files before it releases the first provider turn. Artifact capture
uses the current native coordinator claim and the recorded Core admission. A
brief admission lock waits for at most one second and checks the current owner
after it acquires the lock. A stale, revoked, or unknown owner cannot publish.
The artifact operation does not grant execution or tool authority.

The archive is limited to 512 MiB of launch files. Core streams files and checks
hashes and file identity before and after capture. Pack-internal package links
can resolve to regular source files. Links outside the selected pack are refused.
The published launch directory contains regular files and private, owned
parents. Node and OpenCode must be qualified native ELF executables. A script
wrapper or a changed account fails closed. The selected runtime must still
supply the qualified native executables' platform and system dependencies.

The artifact object uses authenticated encryption and a company-bound key
wrapper. A company can reuse a ready object with the same file descriptor.
Canonical run and harness-backup references keep the object alive. Large launch
files are excluded from each later harness archive. A pending upload records its
exact encrypted object reference before upload, so an interrupted reply can be
retired without guessing an object key.

A ready company closure is reused. Before it copies anything, admission looks
for a ready, verified company object whose descriptor has the same file paths
and SHA-256 digests as the selected manifest. The database matches the target,
paths and digests, so the lookup reads only matching objects, not every
version the company keeps. When one exists, admission pins it
for the run and records the run receipt in one transaction. No file leaves the
sandbox, and nothing is encrypted, uploaded or downloaded. A durable artifact
therefore still exists before the first turn. Concurrent first admissions on
one server with the same company and manifest share one in-flight capture. The
other admissions wait for it, then reuse its ready object under their own
ownership fence. If the shared capture fails, one waiting admission starts the
next capture and the others keep waiting for it. When the running capture has
not finished after 90 seconds, one more waiting admission starts a capture from
its own sandbox, because the copy speed out of a sandbox differs from one
sandbox to the next. At most two captures run at once for one company and
manifest; a capture counts until its copy out of the sandbox ends. A run that
finds a saved object it cannot reuse starts its own capture as soon as a slot
is free, without waiting for the 90 seconds. The first capture that saves a ready object ends the wait
for every admission: an admission whose own capture is still copying reuses that
object and abandons its capture, and an admission whose own capture fails
reuses it too. An abandoned capture never uploads or publishes. Its copy out of
the sandbox is not interrupted: that provider call runs until it ends or reaches
its own timeout, and its local files are then removed. Admissions on different servers may still upload the same closure
independently.

Each capture has the 512 MiB limit; a run can retain at most three pending
uploads. There is no single deadline for the whole capture. Each network step
has its own bound instead: each export command has 120 seconds, and the sandbox
transfer keeps its provider's command timeouts. When the copy out of the
sandbox fails, the failure is `native_provider_artifacts_export_timeout` if the
provider call timed out, and `native_provider_artifacts_export_failed`
otherwise. The upload and the download that
verifies it each have the larger of 120 seconds and the time for the object at
256 KiB per second. When an upload or download step exceeds its bound, the
failure is `native_provider_artifacts_transfer_timeout` and names the step. The
step is then retried from the local copy, up to three attempts in all, without
copying the files out of the sandbox again. Stop interrupts the capture and the
wait for a shared capture. Publication selects one verified ready object under
the closure lock. A loser pins that winner before deleting only its own object.
This bounds each admitted run, not total simultaneous company egress. A burst can
therefore transfer duplicate bytes; distributed upload election is not included.

On cold recovery, Core restores the canonical Runner checkpoint, workspace
snapshot, and native harness data through their normal paths. It also verifies
and decrypts the recorded launch files. The runtime must have the same owned
account UID and absolute home. Core stages the exact files at the recorded
content-addressed paths. It does not replace files in the current image.

Published workspaces retain their recorded directory basename across lease
changes. A replacement allocation with the same provider base therefore keeps
the native session's absolute cwd. The workspace service can restore files to a
different base, but that alone does not authorize changing a native session's
cwd. This change adds no directory aliases and makes no change to the Rust
profile guard.

An explicitly governed continuity break archives the controller launch cache
with the prior session state, receipt, and backups. The cache is not a new
execution authority and must not remain active for the fresh provider session.

Live Runner reattachment does not download or replace the launch files.
Historical sessions that recorded image-rooted paths keep those paths. A governed fresh-session
transition can use a new pack after existing effects and receipts are reconciled.
It must not replay a previous turn or treat a missing result as proof that no
effect occurred.

<a name="source-doc-opencode-cold-recovery--historical-provider-pack-code-sources"></a>

#### Historical provider-pack code sources

An older session can retain its exact pack manifest while the current server
image contains a different pack. When neither the staged nor the preinstalled
pack verifies, the normal uploader resolves the selected historical code from
`ghcr.io/paperclipai/paperclip`. It uses the manifest's recorded source revision
and Linux architecture. The full source-SHA image tag is a lookup hint; a tag
name alone does not prove the code identity.

The resolver verifies the OCI index, selected platform manifest, image config,
source revision, and dedicated provider-pack transport layer. It then verifies
the selected canonical pack manifest, compressed layer hashes, tar paths and
links, and each file layer's plaintext bytes. The final installed pack still
passes the normal verification against the original selected manifest. The
OpenCode version alone cannot admit a different proxy or contract. This source
selection also serves other providers that use the full provider-pack uploader;
it does not change their compatibility or qualification rules.

The code source is downloaded and verified before the uploader can clear or
transfer anything to the target. A historical source requires the existing
qualified archive transport. An unavailable transport leaves the target intact.
Missing images, changed bytes, invalid source identity, and unsupported packs
fail closed. The resolver never resets provider state, substitutes the current
pack, changes the stored launch paths, or starts an old application image.

The temporary cache contains public code and source provenance only. It uses
private, process-account-owned directories and exact manifest keys. An empty
host can reconstruct the cache from the registry. A cached source is checked
again before upload. Imports stream data with a four-GiB code limit and a
three-minute deadline, allow two active imports or cache verifications, and bound queued distinct
sources to 32. Concurrent callers share verification of the same cached pack.
Import waits and downloads respond to cancellation; one cancelled
caller does not cancel a shared import still needed by another caller. Inactive
instances perform no registry reads or cache scans. Each import requires disk
headroom before writing; completed cached code remains until temporary storage
is removed.

The normal per-turn startup owns the source wait, including OpenCode starts
without a warm execution context. Stop, execution-lease loss, and startup
completion cancel that wait. An existing execution context can cancel it sooner.
The source deadline applies before Runner admission. It does not increase the
separate cold-admission or provider-turn time limits.

The resolver uses only an anonymous token scoped to reading this public code
repository. It does not use database, sandbox, model, or object-store credentials.
Its cache and registry dependency are separate from the encrypted S3 backup of
provider conversation state and workspace files.

The Docker publication workflow publishes full source-SHA tags. There is no
image-deletion workflow in this repository, but this is not a permanent registry
retention guarantee. GitHub package administrators can
[delete package versions](https://docs.github.com/en/packages/learn-github-packages/deleting-and-restoring-a-package).
Historical continuation therefore depends on retaining the corresponding code
image in GHCR, or retaining a verified source cache. Deleting both keeps the
session blocked with its original state intact; an S3 provider-state backup alone
does not reconstruct legacy image-owned executable code.

Artifact cleanup uses the existing bounded checkpoint and backup expiration
owners. It requires closed work, settled native ownership, and exact stopped
remote execution receipts. Backup retirement releases only that backup reference.
The separate run reference lasts until fenced checkpoint expiration, including
when an interrupted backup upload is retired while a resume handle still exists.
A remaining backup or run reference keeps the object. A failed external delete keeps its receipt and reference for a later normal
expiration attempt. There is no new idle scan or timer.

Checkpoint expiration checks current resume handles under its existing locks.
It then fences old generations and atomically replaces the expired header with
a versioned, company/run-scoped retirement marker. An earlier handle keeps the
original checkpoint and files. After retirement, readers and header writers
refuse the old checkpoint. Source consumers also check retirement in their
existing ownership query, so a cached old snapshot cannot bypass the barrier.
The marker stays in the existing header index until
external artifact deletion succeeds, including after a server restart. No
transaction waits for a network delete. Families with more than 100 related
runs keep every pin and checkpoint. Missing object storage keeps the marker and
pins for a later normal cleanup attempt.

The capture wait responds to Stop, startup completion, and the execution
deadline. Native bulk transfer does not offer a cancellation signal. Core keeps
that actual transfer registered as pending startup work after it stops waiting.
The late operation can write only its private local scratch files. It cannot
publish after the context closes. It removes its scratch files and releases its
worker responsibility only after actual settlement. Stop does not imply that
this transport has finished.

<a name="source-doc-opencode-cold-recovery--local-qualification"></a>

#### Local qualification

Run the focused server suites with the repository's supported pnpm version:

```sh
pnpm --filter @paperclipai/server exec vitest run --config vitest.config.ts \
  src/services/native-runtime/native-harness-backup-storage.integration.test.ts \
  src/services/native-runtime/native-harness-backup-archive.test.ts \
  src/services/native-runtime/remote-opencode-artifacts.test.ts \
  src/services/native-runtime/native-provider-pack-admission.test.ts \
  src/services/native-runtime/native-provider-artifact-capture.test.ts \
  src/services/native-runtime/native-runner-checkpoint-retirement.test.ts \
  src/services/native-runtime/native-session-executor.test.ts \
  src/__tests__/native-harness-backup-expiration.test.ts \
  src/__tests__/native-harness-backup-expiration-config.test.ts
```

The opt-in Linux qualification requires two locally cached Paperclip images with
full immutable image IDs and different OpenCode proxy hashes. Both images must
have the same Linux architecture and the standard qualified provider pack. The
new image must include the packaged Runner binary at
`/app/server/dist/vendor/paperclip-runner/bin/paperclip-runnerd`.
Build the current checkout's Runner TypeScript SDK first. Use the local Docker
context that has the cached images:

```sh
pnpm --filter @paperclipai/paperclip-runner build:typescript
pnpm --filter @paperclipai/server exec tsx scripts/qualify-opencode-cold-recovery.mts \
  --context desktop-linux \
  --old-image "$OLD_IMAGE" \
  --new-image "$NEW_IMAGE" \
  --output /tmp/opencode-cold-recovery-result.json
```

The command accepts only full `sha256:` image IDs and a local Unix Docker
endpoint. It never pulls an image. It creates isolated PostgreSQL data and two
owned containers. The containers have no network, a read-only image filesystem,
resource limits, and a private fixture OS account. The synthetic model runs on
container loopback. No external model credential or API is used.

The command uses production workspace save/restore, encrypted checkpoint and
harness storage, artifact publication, admission, SDK transport, Rust Runner,
and actual OpenCode. It destroys the original allocation's account and controller
files, changes the image and allocation lease, and restores the same provider
session. It requires the useful workspace file and earlier model context to
survive. Exactly one model request is allowed in each turn. The result records
image IDs, pack digests, checkout revision and dirty state, lease identities,
byte counts, session continuity, and useful output. The command removes only its
own containers and PostgreSQL server. It retains its temporary evidence directory.

The independent object-store fixture uses the real StorageService and encrypted
streams with an owned local directory outside both destroyed allocations. This
qualifies the cold restore contract. It does not qualify a hosted S3 service,
a task's HTTP/actor workflow, or completion of an existing hosted task.

---

<a name="source-docs-adapters-antigravity"></a>

## antigravity

来源 `docs/adapters/antigravity.md`

---
title: Google Antigravity
summary: Set up and run Google Antigravity agents in Paperclip with Gemini 4 and Gemini 3.8 Flash, Google sign-in or Gemini API keys, and read-only /plan reviews
---

Google Antigravity runs as a qualified harness (`antigravity_runtime`) under Paperclip Runner. Paperclip executes Google's pinned official Antigravity ACP server (`1.5.2`) with exact-model admission, so you can assign real repository tasks to Gemini 4 and Gemini 3.8 Flash agents alongside Claude Code and Codex in one Paperclip company.

Every run executes one turn at a time in the task's configured workspace (an isolated local worktree when enabled, your project checkout, or a Cloud sandbox) with company skills, Paperclip MCP tools, plain-language task threads, token usage tracking, instant **Stop**, and automatic recovery from process crashes or transient Google `503` overload responses.

<a name="source-docs-adapters-antigravity--1-quickstart"></a>

#### 1. Quickstart

Google Antigravity is a qualified ACPX profile (revision `2`) and requires no experimental flag or operator candidate grant for ordinary tasks.

<a name="source-docs-adapters-antigravity--step-1-provision-the-runtime-self-hosted-only"></a>

##### Step 1: Provision the runtime (self-hosted only)

On a self-hosted Paperclip host (`darwin-arm64` Apple Silicon macOS or `linux-x64`), install the pinned Antigravity ACP `1.5.2` runtime once:

```sh
paperclipai runtime setup antigravity
```

This command downloads Google's versioned `1.5.2` archive, verifies its registry checksums, and installs the patched two-executable closure into Paperclip's sealed runtime store. On Paperclip Cloud, the runtime closure is bundled in the Cloud image and needs no local setup.

<a name="source-docs-adapters-antigravity--step-2-create-or-update-an-agent"></a>

##### Step 2: Create or update an agent

1. Open **New Agent** (or open an existing agent's **Harness** settings at `/agents/:id/runtime`).
2. Select **Google Antigravity** as the harness.
3. Connect a Google credential through `/apps/connect?source=antigravity` using either method:
   - **Antigravity sign-in:** Authenticates with your Google subscription via OAuth. On a local self-hosted instance, complete sign-in in the browser window and return to Paperclip. On a hosted or remote instance where the browser's `127.0.0.1` redirect page cannot load, copy the full redirect URL from your browser's address bar, paste it into **Antigravity redirect URL**, and click **Submit redirect URL**.
   - **Gemini API key:** Enter a `GEMINI_API_KEY` in the **API key** field (`Enter API key`).
4. Pick a model family and thinking level (for example, **Gemini 4 Neon (High)** on Google sign-in, or **Gemini 3.8 Flash (High)** on a Gemini API key).
5. Save the agent and assign a repository task.

![Google Antigravity agent setup, sign-in, and model picker](/images/adapters/antigravity/setup-connect.png)
*Selecting Google Antigravity, connecting through `/apps/connect?source=antigravity`, and choosing a Gemini model and thinking level.*

<a name="source-docs-adapters-antigravity--2-mental-model-and-key-choices"></a>

#### 2. Mental model and key choices

Google Antigravity plugs into Paperclip's standard control plane: one assignee per task, atomic task checkout, shared company skills and MCP tools, activity logs, and human approval gates. Four configuration choices stay independent:

| Choice | Options | What it controls |
| --- | --- | --- |
| **Authentication route** | **Antigravity sign-in** or **Gemini API key** | Determines how Paperclip authenticates runs and which model catalog is discovered or suggested. |
| **Model and thinking level** | `<family>-<level>` (e.g. `gemini-4-neon-high`, `gemini-3.8-flash-high`) | Sets the model family and reasoning budget admitted for each turn. |
| **Execution mode** | Standard task vs. read-only **`/plan`** mode | Controls whether the agent can edit workspace files immediately or must produce a Paperclip Plan document for human approval first. |
| **Execution target** | Self-hosted host (`darwin-arm64`, `linux-x64`) or Paperclip Cloud sandbox | Controls where the pinned `1.5.2` ACP server and workspace execute. |

<a name="source-docs-adapters-antigravity--per-turn-execution-lifecycle"></a>

##### Per-turn execution lifecycle

Google Antigravity runs **per-turn only** (`lifecycleMode: "per_turn"`). Warm session reuse is not supported yet, including on warm plugin environments (Paperclip Computer, Daytona, and Unikraft). Paperclip automatically keeps Antigravity per-turn on warm plugin targets and rejects explicit warm-session configurations up front with *"Google Antigravity runs one turn at a time. Turn off warm sessions for this agent."*

Because no live ACP `session/load` resume has been verified against `1.5.2`, the harness capability profile keeps `recovery` set to `unverified`. Interrupted turns recover cleanly through fresh replacement turns or **Retry**.

<a name="source-docs-adapters-antigravity--read-only-plan-approval-workflow"></a>

##### Read-only `/plan` approval workflow

Start a task comment with `/plan <request>` (or send bare `/plan` to switch the composer into **Plan** mode). Paperclip routes the turn in read-only Plan mode so the Antigravity agent inspects the repository without modifying workspace files and writes a structured Paperclip Plan document. Workspace edits begin only after a human approves the plan.

![Read-only /plan document and human approval gate](/images/adapters/antigravity/plan-approval.png)
*Antigravity inspecting a repository read-only and waiting for human approval on a structured Plan document.*

<a name="source-docs-adapters-antigravity--3-configuration-and-model-catalog"></a>

#### 3. Configuration and model catalog

Under the hood, Paperclip stores a Google Antigravity agent as `adapterType: "paperclip_runner"` with:

```json
{
  "provider": "acpx",
  "acpxAgent": "antigravity",
  "model": "gemini-4-neon-high"
}
```

<a name="source-docs-adapters-antigravity--model-ids-and-thinking-levels"></a>

##### Model IDs and thinking levels

Antigravity model IDs combine a model family and a thinking level (`<family>-<level>`). Thinking level labels map to `Minimal`, `Low`, `Medium`, `High`, `Extra high` (`extra_high` on the ACP server; `xhigh` in Google account catalogs), and `Max` (Google account catalogs only).

| Auth route | Catalog source | Default suggestion | Available families and levels |
| --- | --- | --- | --- |
| **Antigravity sign-in** (Google OAuth) | Live discovery from the signed-in Google account | Account catalog order | All models enabled on that Google account, including **Gemini 4 Neon** (`Low`, `Medium`, `High`, `Extra high`), **Gemini 4 Hydrogen** (`Low`, `Medium`, `High`, `Extra high`), **Gemini 4 Carbon** (`Low`, `Medium`, `High`), **Gemini 4 Argon** (`Low`, `Medium`, `High`), **Gemini 3.8–3.5 Flash**, and **Gemini 3.1 Pro**. |
| **Gemini API key** (`GEMINI_API_KEY`) | Static catalog from pinned `1.5.2` runtime (suggestions, not an allowlist) | `gemini-3.8-flash-high` | 14 Gemini 3 variants (**Gemini 3.8 / 3.7 / 3.6 / 3.5 Flash** at `High`/`Medium`/`Low`; **Gemini 3.1 Pro** at `High`/`Low`) plus 14 Gemini 4 variants labeled **`needs a paid Gemini API plan`**. |

> **Gemini API-key quota note:** On the `GEMINI_API_KEY` route, Paperclip's exact-model admission patch (`1.5.2-paperclip.2`) admits Gemini 4 model IDs directly, but Gemini 4 inference requires a **paid Gemini API plan with Gemini 4 quota**. Free-tier API keys have zero Gemini 4 Neon quota, and free-tier API-key prompt execution is unverified in the current qualification (keys can be admitted yet still refused at prompt time). Use a paid Gemini API key (with `gemini-3.8-flash-high` as the default suggestion for keys with Gemini 3 Flash inference quota) or connect a Google subscription via **Antigravity sign-in**.

> **No Orchestrator model:** Google's pinned `1.5.2` ACP server does not expose the `"Orchestrator (Neon)"` model option.

<a name="source-docs-adapters-antigravity--running-alongside-other-harnesses"></a>

##### Running alongside other harnesses

You can run Google Antigravity agents in the same company as Claude Code, Codex, OpenCode, GitHub Copilot, and other Paperclip harnesses, or switch an existing agent's harness in `/agents/:id/runtime` without rebuilding its instructions, skills, or repository assignments.

![Antigravity runtime settings and multi-harness team view](/images/adapters/antigravity/runtime-team.png)
*Google Antigravity configured in `/agents/:id/runtime` alongside Claude Code and Codex teammates.*

<a name="source-docs-adapters-antigravity--4-security-credentials-and-permissions"></a>

#### 4. Security, credentials, and permissions

- **Separate runtime credential:** **Antigravity sign-in** stores a dedicated Antigravity runtime credential in Paperclip's encrypted company secret store. Google Drive and other workspace app connections stay separate.
- **Task-private credential staging:** For each run, Paperclip stages a sanitized credential JSON (client ID, client secret, refresh token, token URI, required scopes, and optional `project_id` — never an access-token cache or raw account email) into a private per-task directory (`0700` directory, `0600` token file) and removes it when the run ends. Rotated refresh tokens write back with account-identity and generation checks so concurrent reconnects cannot mix credentials.
- **Reserved environment variables:** Paperclip strips or blocks `PAPERCLIP_ACPX_ANTIGRAVITY_AUTH_JSON_SECRET`, `GEMINI_*`, and `GOOGLE_*` overrides from untrusted project environments so task-configured variables cannot hijack credentials.
- **Disconnect deletes Paperclip's copy only:** Disconnecting or removing an **Antigravity sign-in** deletes the stored credential in Paperclip and logs an activity entry, but **does not call Google's token revoke endpoint**. Your local Antigravity app and CLI stay signed in. To revoke access at Google as well, remove the app under your Google account's third-party connections (which signs that Google account out of Antigravity everywhere).
- **Binary integrity:** Every launch hashes the pinned `1.5.2` executable descriptor against its pinned digest before spawning.

<a name="source-docs-adapters-antigravity--5-self-hosted-vs-paperclip-cloud"></a>

#### 5. Self-hosted vs. Paperclip Cloud

| Dimension | Self-hosted Paperclip | Paperclip Cloud |
| --- | --- | --- |
| **Availability** | Available now after running `paperclipai runtime setup antigravity`. | Live in production Paperclip Cloud (`antigravity_runtime`, rev 2) with no local runtime setup required. |
| **Supported host platforms** | **`darwin-arm64`** (Apple Silicon macOS) and **`linux-x64`** are supported and verified. `darwin-x64` (Intel Mac) is not supported. `linux-arm64` is statically verified only and not live-qualified. | Managed `linux-x64` Cloud environments (Paperclip Computer, Daytona, Unikraft, and platform-managed sandboxes). |
| **Google sign-in flow** | Local OAuth loopback in your browser (with manual redirect URL paste available when accessing remotely). | Hosted redirect-URL paste flow in `/apps/connect?source=antigravity` (paste the `127.0.0.1` redirect URL and click **Submit redirect URL**; single-use, POST-body only, never logged). |
| **Gemini API key** | Supported via `GEMINI_API_KEY` connection. | Supported via `GEMINI_API_KEY` connection. |
| **Experimental `/swarm`** | Opt-in local-only (see Section 7). | Not available in Cloud. |

<a name="source-docs-adapters-antigravity--6-troubleshooting-and-recovery"></a>

#### 6. Troubleshooting and recovery

| Symptom or error | Cause | What to do |
| --- | --- | --- |
| **`<Model> is not available with this Gemini API key. Use a key on a paid Gemini API plan that includes Gemini 4, or choose a Gemini 3 model.`** | A Gemini 4 model was selected with a Gemini API key that lacks Gemini 4 access or has zero quota (a zero-quota `429` refusal, distinct from ordinary rate limits or transient `503` overload). | Attach a paid Gemini API key with Gemini 4 quota, connect **Antigravity sign-in**, or select `gemini-3.8-flash-high` if your key has Gemini 3 Flash inference quota (free-tier API-key inference is unverified). |
| **`<Model> is not available to this Google account.`** | The selected model ID is not enabled on the signed-in Google account. | Refresh models on the connection and select a model returned in that account's catalog. |
| **`This server does not have the current Google Antigravity runtime...`** | The pinned `1.5.2` runtime closure is missing or outdated on a self-hosted server. | Run `paperclipai runtime setup antigravity` on the host (`darwin-arm64` or `linux-x64`) and retry model discovery. |
| **Transient Google `503` overload during a run** | Temporary provider capacity refusal from Google. | Paperclip automatically retries transient capacity errors and preserves already-accepted completions without duplicate replies. Wait for recovery or use **Retry** if bounded retries exhaust. |
| **`Google Antigravity runs one turn at a time. Turn off warm sessions for this agent.`** | Agent or environment attempted to force warm session reuse. | Keep the agent in `per_turn` lifecycle mode. |
| **Hosted redirect URL paste rejected** | Expired attempt, mismatched OAuth `state`, reused code, or another user's attempt. | Start a fresh sign-in attempt in `/apps/connect?source=antigravity` and paste the complete `127.0.0.1` URL from the address bar. |

Inspect full run traces, token usage, model receipts, and error codes directly in the task thread and run inspector.

<a name="source-docs-adapters-antigravity--7-experimental-local-only-swarm-off-by-default"></a>

#### 7. Experimental local-only `/swarm` (off by default)

Google's pinned `1.5.2` ACP server does not include native `/swarm`. Paperclip provides an optional, **experimental, local-only** `/swarm` integration routed through Google's separate Antigravity CLI (`agy acp` `1.5.15`):

- **Enablement:** Off by default. Turn on **Settings → Experimental → Google Antigravity swarm** (`enableAntigravitySwarm`) and install the CLI runtime on the host with `paperclipai runtime setup antigravity-cli`.
- **Requirements:** Local self-hosted instance (`darwin-arm64` or `linux-x64`), local Google sign-in (on macOS the CLI uses its own keychain sign-in), and a `standard` task. Maximum request length is `16,000` characters.
- **Refused up front:** Paperclip refuses `/swarm` in Paperclip Cloud or remote environments, with a Gemini API key, in chats, in **Plan** or **Ask** mode, or when per-message model/effort overrides are set.
- **Channel selection:** Defaults to `PAPERCLIP_ANTIGRAVITY_SWARM_CHANNEL=provider_default` (Google's default CLI channel, which can change with less notice); set `stable` to target Google's stable endpoint.
- **Trust and UI boundaries:** Swarm helpers execute shell commands in Antigravity `auto` mode and are **not OS-sandboxed by Paperclip** (Paperclip's outside-path check stops the swarm on visible coordinator changes outside the task folder, not inside helper sub-shells). Paperclip displays coordinator progress steps and one combined token usage total; per-helper live UI cards are not shipped.

---

<a name="source-docs-adapters-gemini-local"></a>

## gemini-local

来源 `docs/adapters/gemini-local.md`

---
title: Gemini CLI
summary: Gemini CLI local adapter setup and configuration
---

The `gemini_local` adapter runs Google's Gemini CLI locally. It supports session persistence with `--resume`, skills injection, and structured `stream-json` output parsing.

<a name="source-docs-adapters-gemini-local--prerequisites"></a>

#### Prerequisites

- Gemini CLI installed (`gemini` command available)
- `GEMINI_API_KEY` or `GOOGLE_API_KEY` set, or local Gemini CLI auth configured

<a name="source-docs-adapters-gemini-local--configuration-fields"></a>

#### Configuration Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `cwd` | string | Yes | Working directory for the agent process (absolute path; created automatically if missing when permissions allow) |
| `model` | string | No | Gemini model to use. Defaults to `auto`. |
| `promptTemplate` | string | No | Prompt used for all runs |
| `instructionsFilePath` | string | No | Markdown instructions file prepended to the prompt |
| `env` | object | No | Environment variables (supports secret refs) |
| `timeoutSec` | number | No | Process timeout (0 = no timeout) |
| `graceSec` | number | No | Grace period before force-kill |
| `yolo` | boolean | No | Pass `--approval-mode yolo` for unattended operation |

<a name="source-docs-adapters-gemini-local--session-persistence"></a>

#### Session Persistence

The adapter persists Gemini session IDs between heartbeats. On the next wake, it resumes the existing conversation with `--resume` so the agent retains context.

Session resume is cwd-aware: if the working directory changed since the last run, a fresh session starts instead.

If resume fails with an unknown session error, the adapter automatically retries with a fresh session.

<a name="source-docs-adapters-gemini-local--skills-injection"></a>

#### Skills Injection

The adapter symlinks Paperclip skills into the Gemini global skills directory (`~/.gemini/skills`). Existing user skills are not overwritten.

<a name="source-docs-adapters-gemini-local--environment-test"></a>

#### Environment Test

Use the "Test Environment" button in the UI to validate the adapter config. It checks:

- Gemini CLI is installed and accessible
- Working directory is absolute and available (auto-created if missing and permitted)
- API key/auth hints (`GEMINI_API_KEY` or `GOOGLE_API_KEY`)
- A live hello probe (`gemini --output-format json "Respond with hello."`) to verify CLI readiness

---

<a name="source-docs-adapters-kimi-local"></a>

## kimi-local

来源 `docs/adapters/kimi-local.md`

---
title: Kimi Code CLI
summary: Kimi Code CLI local adapter setup and configuration
---

The `kimi_local` adapter runs the Kimi Code CLI (`kimi`) locally. It has two execution engines: the default **ACP engine** (`kimi acp`, streaming transcript with live tool status, matching `claude_local`/`gemini_local`) and a **CLI lane** (`kimi -p --output-format stream-json`) selected explicitly with `engine: cli`. It supports session persistence, per-run skill delivery via `--skills-dir`, thinking-effort control, and structured output parsing.

<a name="source-docs-adapters-kimi-local--prerequisites"></a>

#### Prerequisites

- Kimi Code CLI installed (`kimi` command available; npm package `@moonshot-ai/kimi-code`)
- Authentication configured via one of:
  - `kimi login` (OAuth device flow; credentials stored under `$KIMI_CODE_HOME`, default `~/.kimi-code/`)
  - A provider configured in Kimi's `config.toml` (`[providers.<name>]`)
  - The `KIMI_MODEL_NAME` + `KIMI_MODEL_API_KEY` environment pair (optionally `KIMI_MODEL_BASE_URL`, `KIMI_MODEL_PROVIDER_TYPE`), set in the adapter env or server shell

<a name="source-docs-adapters-kimi-local--configuration-fields"></a>

#### Configuration Fields

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `engine` | string | No | Execution engine: `acp` (default; streaming ACP lane via `kimi acp`), `cli` (headless `kimi -p` lane), or unset/`auto` (ACP; unavailable prerequisites fail the run). |
| `cwd` | string | Yes | Working directory for the agent process (absolute path; created automatically if missing when permissions allow) |
| `model` | string | No | Kimi model alias (`provider/model`). Defaults to `kimi-code/kimi-for-coding`. When empty, Kimi uses `default_model` from its own `config.toml`. |
| `promptTemplate` | string | No | Prompt used for all runs |
| `instructionsFilePath` | string | No | Markdown instructions file prepended to the prompt. Sibling files in the same directory (`HEARTBEAT.md`, `SOUL.md`, `TOOLS.md`) are made readable via `--add-dir` on local runs. |
| `effort` | string | No | Thinking effort (`low` \| `medium` \| `high` \| `max`). **CLI lane only**: forwarded as `KIMI_MODEL_THINKING_EFFORT` for effort-capable models (currently `kimi-code/k3`); `medium` maps to `high` since Kimi has no medium tier. Ignored for models without `support_efforts`, and not forwarded on the default ACP engine lane — pin `engine: cli` when effort control matters. |
| `command` | string | No | CLI command override. Defaults to `kimi`. |
| `extraArgs` | string[] | No | Additional CLI arguments appended to every run |
| `env` | object | No | Environment variables (supports secret refs) |
| `timeoutSec` | number | No | Process timeout (0 = no timeout) |
| `graceSec` | number | No | Grace period before force-kill |

<a name="source-docs-adapters-kimi-local--execution-engine"></a>

#### Execution Engine

By default the adapter runs Kimi through the **ACP engine** (`kimi acp`, an Agent Client Protocol server over stdio), the same shared engine used by `claude_local`, `codex_local`, and `gemini_local`. ACP streams the transcript live: assistant text arrives as deltas and tool calls report a `pending`/`completed` status, so the issue thread updates continuously instead of in bursts.

Engine selection (`engine` config field):

- unset or `auto`: use ACP when its prerequisites pass (Node >= 20, resolvable `kimi acp` command, a bidirectional process target), otherwise fail with an actionable setup error.
- `acp`: require ACP; startup failures surface as run errors rather than falling back.
- `cli`: pin the headless CLI lane described below.

The ACP lane reuses the shared acpx session codec, transcript parser, and CLI event formatter, so sessions, transcripts, and logs render identically to the other ACP adapters.

<a name="source-docs-adapters-kimi-local--headless-execution-cli-lane"></a>

#### Headless Execution (CLI lane)

Runs execute as `kimi -p <prompt> --output-format stream-json` (plus `-m <model>` when configured and `-r <sessionId>` when resuming). On local runs the adapter also passes `--add-dir <instructions-dir>` so the agent can read sibling instruction files, and `--skills-dir <dir>` when skills are desired (see below). The prompt is passed as an argument, not stdin. The adapter sets a headless-safe environment (`CI=1`, `NO_COLOR=1`, `KIMI_CODE_NO_AUTO_UPDATE=1`, and `TERM=dumb` when unset) so unattended heartbeats never block on interactive prompts, theme detection, or update preflight; user-configured env values always win.

<a name="source-docs-adapters-kimi-local--instructions-bundle"></a>

#### Instructions Bundle

When `instructionsFilePath` points at a managed instruction bundle, the entry file (e.g. `AGENTS.md`) is prepended to the prompt along with a directive that names its sibling files (`HEARTBEAT.md`, `SOUL.md`, `TOOLS.md`). On local runs the containing directory is exposed to Kimi via `--add-dir`, so the agent can actually open those companion files instead of only seeing the entry file.

<a name="source-docs-adapters-kimi-local--thinking-effort"></a>

#### Thinking Effort

The `effort` field applies to the **headless CLI lane only** (`engine: cli`). On the default ACP engine lane it is currently **not forwarded**: Kimi's ACP interface exposes a separate `thinking` config option that Paperclip does not wire yet, so an effort configured on an ACP-lane agent leaves Kimi's own default behavior in place. Pin `engine: cli` when thinking-effort control matters. On the CLI lane, `effort` is forwarded as the `KIMI_MODEL_THINKING_EFFORT` operational override, which applies to Kimi providers including managed OAuth models. Kimi has no per-invocation effort flag and no `medium` tier, so `medium` is mapped to `high`; `low`, `high`, and `max` pass through. Effort is only sent for models that advertise `support_efforts` (currently `kimi-code/k3`) to avoid provider rejections; extend `EFFORT_CAPABLE_MODELS` in the adapter as more models gain support.

<a name="source-docs-adapters-kimi-local--session-persistence"></a>

#### Session Persistence

The adapter captures the Kimi session id from the trailing `session.resume_hint` meta event and persists it between heartbeats. On the next wake, it resumes the existing conversation with `-r <session_id>` so the agent retains context.

Session resume is cwd-aware: if the working directory changed since the last run, a fresh session starts instead.

If resume fails with an unknown/unrecoverable session error, the adapter automatically retries with a fresh session.

<a name="source-docs-adapters-kimi-local--skills-delivery"></a>

#### Skills Delivery

Desired Paperclip skills are delivered from a dedicated per-run directory passed via `--skills-dir`, so skills load reliably and in isolation without writing into the shared `~/.kimi-code/skills` home. On remote runs the skills snapshot is synced to the target and `--skills-dir` points at that isolated copy — Paperclip never overwrites `$KIMI_CODE_HOME/skills`, so skills installed by the operator or other agents are left intact. `--skills-dir` is only passed when at least one skill is desired, so unconfigured agents keep Kimi's default skill discovery.

<a name="source-docs-adapters-kimi-local--control-plane-skill"></a>

##### Control-plane skill

`paperclipai agent local-cli <agentRef> -C <companyId>` installs the Paperclip control-plane skills into `~/.kimi-code/skills` (honoring `KIMI_CODE_HOME`), alongside the existing `~/.codex/skills` and `~/.claude/skills` targets. Kimi auto-discovers this home on every run, so the agent has the control-plane API reference (issue/comment/interaction routes) from turn one rather than rediscovering endpoints by trial and error. Pass `--no-install-skills` to skip. This is independent of the per-run `--skills-dir` delivery above, which only applies when an agent has explicitly configured skills.

<a name="source-docs-adapters-kimi-local--environment-test"></a>

#### Environment Test

Use the "Test Environment" button in the UI to validate the adapter config. It checks:

- Kimi CLI is installed and accessible (`kimi --version`)
- Working directory is absolute and available (auto-created if missing and permitted)
- Auth availability (OAuth credential/config files under `$KIMI_CODE_HOME`, or the `KIMI_MODEL_NAME` + `KIMI_MODEL_API_KEY` env pair)
- A live hello probe (`kimi -p "Respond with hello." --output-format stream-json`) to verify CLI readiness

<a name="source-docs-adapters-kimi-local--notes"></a>

#### Notes

- Both execution engines are supported: the ACP engine (`kimi acp`, default) and the headless CLI lane (`engine=cli`).
- Available model aliases on a standard install: `kimi-code/kimi-for-coding` (K2.7 Coding), `kimi-code/kimi-for-coding-highspeed` (K2.7 Coding Highspeed), `kimi-code/k3` (K3).

---

<a name="source-packages-adapters-cursor-local-changelog"></a>

## @paperclipai/adapter-cursor-local

来源 `packages/adapters/cursor-local/CHANGELOG.md`

<a name="source-packages-adapters-cursor-local-changelog--paperclipaiadapter-cursor-local"></a>

### @paperclipai/adapter-cursor-local

<a name="source-packages-adapters-cursor-local-changelog--031"></a>

#### 0.3.1

<a name="source-packages-adapters-cursor-local-changelog--patch-changes"></a>

##### Patch Changes

- Stable release preparation for 0.3.1
- Updated dependencies
  - @paperclipai/adapter-utils@0.3.1

<a name="source-packages-adapters-cursor-local-changelog--030"></a>

#### 0.3.0

<a name="source-packages-adapters-cursor-local-changelog--minor-changes"></a>

##### Minor Changes

- Stable release preparation for 0.3.0

<a name="source-packages-adapters-cursor-local-changelog--patch-changes-1"></a>

##### Patch Changes

- Updated dependencies
  - @paperclipai/adapter-utils@0.3.0

<a name="source-packages-adapters-cursor-local-changelog--027"></a>

#### 0.2.7

<a name="source-packages-adapters-cursor-local-changelog--patch-changes-2"></a>

##### Patch Changes

- Added initial `cursor` adapter package for local Cursor CLI execution

---

<a name="source-packages-adapters-grok-local-src-server-fixtures-readme"></a>

## Device-login sample fixture

来源 `packages/adapters/grok-local/src/server/__fixtures__/README.md`

<a name="source-packages-adapters-grok-local-src-server-fixtures-readme--device-login-sample-fixture"></a>

### Device-login sample fixture

This fixture holds redacted, real Grok device-login output. A capture step ran
`grok login --device-auth` inside a Daytona sandbox and recorded the output. The
capture step redacted every secret before it kept the text. The parser test
reads this fixture. The test never reads a live secret.

<a name="source-packages-adapters-grok-local-src-server-fixtures-readme--source"></a>

#### Source

- Capture date (UTC): `2026-08-28`.
- CLI version: `grok 1.0.5 (5115b46bc9)`.
- Host: Daytona sandbox, Ubuntu 22.04, `x86_64`.
- Transport: a pipe with no pseudo-terminal. The Grok prompt reaches a plain
  pipe, so the fixture holds line-feed-only line endings, with no carriage
  return.

<a name="source-packages-adapters-grok-local-src-server-fixtures-readme--file"></a>

#### File

| File | Condition | Expected parse result |
|---|---|---|
| `device-login-prompt.txt` | Normal prompt, no pseudo-terminal | a URL and a code |

<a name="source-packages-adapters-grok-local-src-server-fixtures-readme--redaction"></a>

#### Redaction

The capture step transformed every real one-time code to the placeholder
`XXXX-XXXX`. The placeholder keeps the observed shape: four characters, a
hyphen, then four characters. The parser matches this grounded structure and
does not invent an alphabet, so the committed fixture parses to a code with no
real secret in the repository.

The capture step checked the final text for common credential field names and
for an unredacted device-code pattern. It found no match.

---

<a name="source-packages-adapters-hermes-gateway-readme"></a>

## Hermes Gateway Adapter Compatibility Shim

来源 `packages/adapters/hermes-gateway/README.md`

<a name="source-packages-adapters-hermes-gateway-readme--hermes-gateway-adapter-compatibility-shim"></a>

### Hermes Gateway Adapter Compatibility Shim

`@paperclipai/adapter-hermes-gateway` is a deprecated compatibility shim.

Use `@paperclipai/hermes-paperclip-adapter` for new installs and import gateway
entrypoints from `@paperclipai/hermes-paperclip-adapter/gateway`. The adapter
type remains `hermes_gateway`; only package ownership changed.

`hermes_gateway` is for an already-running Hermes API server. It does not start
the local Hermes CLI. If Paperclip should launch local `hermes chat` as a child
process, use `hermes_local` from `@paperclipai/hermes-paperclip-adapter`
instead.

The shim preserves the legacy exports for one release:

- `.`
- `./server`
- `./ui`
- `./cli`
- `./ui-parser`

These exports forward to the unified Hermes package. Existing
`@paperclipai/adapter-hermes-gateway` plugin installs should continue to load
during the compatibility window, but should migrate to
`@paperclipai/hermes-paperclip-adapter` before the shim is removed.

---

<a name="source-packages-adapters-hermes-readme"></a>

## Paperclip Adapters for Hermes Agent

来源 `packages/adapters/hermes/README.md`

<a name="source-packages-adapters-hermes-readme--paperclip-adapters-for-hermes-agent"></a>

### Paperclip Adapters for Hermes Agent

A [Paperclip](https://paperclip.ing) adapter package that lets you run [Hermes Agent](https://github.com/NousResearch/hermes-agent) as a managed employee in a Paperclip company.

Hermes Agent is a full-featured AI agent by [Nous Research](https://nousresearch.com) with 30+ native tools, persistent memory, session persistence, 80+ skills, MCP support, and multi-provider model access.

This package owns both built-in Hermes adapter types:

- `hermes_local` runs the local Hermes CLI as a child process. The package root exports remain compatible with the original local adapter.
- `hermes_gateway` calls an already-running Hermes API server over HTTP/SSE. Gateway entrypoints live under the `./gateway` export namespace.

Choose `hermes_local` when Paperclip and Hermes run on the same trusted host
and Paperclip should start `hermes chat` for each heartbeat. Choose
`hermes_gateway` when Hermes is already running as an API server, often on
another host, in Docker, or behind a private-network/TLS endpoint. The adapter
type keys did not change during package consolidation.

<a name="source-packages-adapters-hermes-readme--key-features"></a>

#### Key Features

This adapter provides:

- **8 inference providers** — Anthropic, OpenRouter, OpenAI, Nous, OpenAI Codex, ZAI, Kimi Coding, MiniMax
- **Skills integration** — Scans both Paperclip-managed and Hermes-native skills (`~/.hermes/skills/`), with sync/list/resolve APIs
- **Structured transcript parsing** — Raw Hermes stdout is parsed into typed `TranscriptEntry` objects so Paperclip renders proper tool cards with status icons and expand/collapse
- **Rich post-processing** — Converts Hermes ASCII banners, setext headings, and `+--+` table borders into clean GFM markdown
- **Comment-driven wakes** — Agents wake to respond to issue comments, not just task assignments
- **Auto model detection** — Reads `~/.hermes/config.yaml` to pre-populate the UI with the user's configured model
- **Session codec** — Structured validation and migration of session state across heartbeats
- **Benign stderr reclassification** — MCP init messages and structured logs are reclassified so they don't appear as errors in the UI
- **Session source tagging** — Sessions are tagged as `tool` source so they don't clutter the user's interactive history
- **Filesystem checkpoints** — Optional `--checkpoints` for rollback safety
- **Thinking effort control** — Passes `--reasoning-effort` for thinking/reasoning models

<a name="source-packages-adapters-hermes-readme--hermes-agent-capabilities"></a>

##### Hermes Agent Capabilities

| Feature | Claude Code | Codex | Hermes Agent |
|---------|------------|-------|-------------|
| Persistent memory | ❌ | ❌ | ✅ Remembers across sessions |
| Native tools | ~5 | ~5 | 30+ (terminal, file, web, browser, vision, git, etc.) |
| Skills system | ❌ | ❌ | ✅ 80+ loadable skills |
| Session search | ❌ | ❌ | ✅ FTS5 search over past conversations |
| Sub-agent delegation | ❌ | ❌ | ✅ Parallel sub-tasks |
| Context compression | ❌ | ❌ | ✅ Auto-compresses long conversations |
| MCP client | ❌ | ❌ | ✅ Connect to any MCP server |
| Multi-provider | Anthropic only | OpenAI only | ✅ 8 providers out of the box |

<a name="source-packages-adapters-hermes-readme--installation"></a>

#### Installation

This package ships with Paperclip core as the built-in `hermes_local` and
`hermes_gateway` adapters. No Adapter manager installation is required for
normal Paperclip use.

<a name="source-packages-adapters-hermes-readme--prerequisites"></a>

##### Prerequisites

- [Hermes Agent](https://github.com/NousResearch/hermes-agent) installed (`pip install hermes-agent`)
- Python 3.10+
- At least one LLM API key (Anthropic, OpenRouter, or OpenAI)

<a name="source-packages-adapters-hermes-readme--quick-start"></a>

#### Quick Start

<a name="source-packages-adapters-hermes-readme--1-optional-override-the-built-in-for-adapter-development"></a>

##### 1. Optional: override the built-in for adapter development

For local adapter development, install the package from a local path in Adapter
manager, or add an entry to `~/.paperclip/adapter-plugins.json` and restart
Paperclip. The external package can override either built-in Hermes adapter
while it is enabled:

```json
[
  {
    "packageName": "@paperclipai/hermes-paperclip-adapter",
    "localPath": "/absolute/path/to/paperclip/packages/adapters/hermes",
    "type": "hermes_local",
    "installedAt": "2026-06-23T00:00:00.000Z"
  }
]
```

Use `"type": "hermes_gateway"` with the same package when testing a gateway
override.

The package root exports `createServerAdapter()` for the local server adapter,
a declarative config schema for the generic agent form, and `./ui-parser` for
local run transcript parsing. Gateway entrypoints are exported from `./gateway`,
`./gateway/server`, `./gateway/ui`, `./gateway/cli`, and `./gateway/ui-parser`.
Paperclip core imports these same package entrypoints for built-in adapter
registration.

<a name="source-packages-adapters-hermes-readme--2-create-a-local-hermes-agent-in-paperclip"></a>

##### 2. Create a local Hermes agent in Paperclip

In the Paperclip UI or via API, create an agent with adapter type `hermes_local`:

```json
{
  "name": "Hermes Engineer",
  "adapterType": "hermes_local",
  "adapterConfig": {
    "model": "anthropic/claude-sonnet-4",
    "maxIterations": 50,
    "timeoutSec": 1800,
    "persistSession": true,
    "enabledToolsets": ["terminal", "file", "web"]
  }
}
```

This mode shells out to the local `hermes` CLI. Paperclip injects runtime
environment variables and captures stdout/stderr from the child process.

<a name="source-packages-adapters-hermes-readme--3-create-a-hermes-gateway-agent-in-paperclip"></a>

##### 3. Create a Hermes gateway agent in Paperclip

Start Hermes with its API server enabled first:

```bash
API_SERVER_ENABLED=true \
API_SERVER_KEY=<generated-secret> \
hermes gateway run --replace --accept-hooks
```

Then create an agent with adapter type `hermes_gateway`:

```json
{
  "name": "Hermes Gateway Engineer",
  "adapterType": "hermes_gateway",
  "adapterConfig": {
    "apiBaseUrl": "http://127.0.0.1:8642",
    "apiKey": "<same-value-as-API_SERVER_KEY>",
    "paperclipApiUrl": "http://127.0.0.1:3100",
    "sessionKeyStrategy": "issue",
    "timeoutSec": 600
  }
}
```

If the URL you have is the default Hermes dashboard at
`http://127.0.0.1:9119` or the default chat URL at
`http://127.0.0.1:9119/chat`, Paperclip maps it to
`http://127.0.0.1:9119/api` before calling Hermes API routes. `/chat` and the
dashboard root are browser UI routes; Paperclip tests `/api/health` and starts
runs with `/api/v1/runs` after mapping them to the API base.

This mode does not start Hermes. It creates runs with `POST /v1/runs`, streams
Hermes events with SSE, polls run status as a fallback, and stops timed-out runs
with `POST /v1/runs/{run_id}/stop`.

<a name="source-packages-adapters-hermes-readme--compatibility-with-the-old-gateway-package"></a>

##### Compatibility with the old gateway package

`@paperclipai/adapter-hermes-gateway` remains as a deprecated compatibility shim
for one release. It re-exports the gateway entrypoints from
`@paperclipai/hermes-paperclip-adapter/gateway` and preserves the legacy exports
for existing plugin installs. New installs and built-in Paperclip registrations
should use `@paperclipai/hermes-paperclip-adapter`; the adapter type remains
`hermes_gateway`.

<a name="source-packages-adapters-hermes-readme--runtime-api-guidance"></a>

##### Runtime API guidance

Hermes receives Paperclip runtime identity through environment variables:

- `PAPERCLIP_API_URL`
- `PAPERCLIP_API_KEY`
- `PAPERCLIP_RUN_ID`

Prompts should reference those variables directly. Command output may redact
secret values, so do not copy printed tokens into comments or config. Use
`Authorization: Bearer $PAPERCLIP_API_KEY` on Paperclip API requests and
`X-Paperclip-Run-Id: $PAPERCLIP_RUN_ID` on mutating issue requests. For
multiline comments or status updates, preserve newlines with a heredoc plus
`jq --arg`.

<a name="source-packages-adapters-hermes-readme--hermes-originated-paperclip-tasks"></a>

##### Hermes-originated Paperclip tasks

The package includes a Hermes skill/helper for the reverse direction: a user
starts in Hermes and asks Hermes to create or update Paperclip work. This is not
the same as Paperclip waking Hermes through `hermes_local` or `hermes_gateway`.

Configure Paperclip access in Hermes env/profile secrets, not prompt text:

```bash
PAPERCLIP_API_URL=http://127.0.0.1:3100/api
PAPERCLIP_BRIDGE_API_KEY=<task-bridge-scoped-agent-api-key>
```

Optional env values:

- `PAPERCLIP_COMPANY_ID`
- `PAPERCLIP_AGENT_ID`
- `PAPERCLIP_RUN_ID`

The bundled `paperclip-task-bridge` skill provides deterministic helper
commands:

```bash
node ./paperclip-task.mjs list-assigned
node ./paperclip-task.mjs create-task --parent-id "<approved-parent-issue-id>" --title "Investigate checkout failures" --description "Capture failing request and root cause."
node ./paperclip-task.mjs comment --issue PAP-123 --body "Found the failing request path."
node ./paperclip-task.mjs update-status --issue PAP-123 --status in_review --comment "Ready for review."
```

The helper reads credentials from environment variables and prints only JSON
summaries. It supports `create-task`, `comment`, `update-status`, and
`list-assigned`.

Create the bridge key with `scope.kind = "task_bridge"` plus a `parentIssueId`
or `projectId` boundary. Do not use a normal claimed agent API key for
internet-facing Hermes chat/webhook task-bridge operations.

<a name="source-packages-adapters-hermes-readme--4-assign-work"></a>

##### 4. Assign work

Create issues in Paperclip and assign them to your Hermes agent. On each heartbeat, Hermes will:

1. Receive the task instructions
2. Use its full tool suite to complete the work
3. Report results back to Paperclip
4. Persist session state for continuity

<a name="source-packages-adapters-hermes-readme--configuration-reference"></a>

#### Configuration Reference

<a name="source-packages-adapters-hermes-readme--core"></a>

##### Core

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `model` | string | `anthropic/claude-sonnet-4` | Model in `provider/model` format |
| `provider` | string | *(auto-detected)* | API provider: `auto`, `openrouter`, `nous`, `openai-codex`, `zai`, `kimi-coding`, `minimax`, `minimax-cn` |
| `timeoutSec` | number | `1800` | Execution timeout in seconds |
| `graceSec` | number | `10` | Grace period before SIGKILL |

<a name="source-packages-adapters-hermes-readme--tools"></a>

##### Tools

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `toolsets` | string | *(all)* | Comma-separated toolsets to enable (e.g. `"terminal,file,web"`) |

Available toolsets: `terminal`, `file`, `web`, `browser`, `code_execution`, `vision`, `mcp`, `creative`, `productivity`

<a name="source-packages-adapters-hermes-readme--session--workspace"></a>

##### Session & Workspace

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `cwd` | string | *(assigned task workspace)* | Absolute working directory override. Without an override, use Paperclip's resolved task workspace. |
| `persistSession` | boolean | `true` | Resume sessions across heartbeats |
| `worktreeMode` | boolean | `false` | Git worktree isolation |
| `checkpoints` | boolean | `false` | Enable filesystem checkpoints for rollback |

<a name="source-packages-adapters-hermes-readme--advanced"></a>

##### Advanced

| Field | Type | Default | Description |
|-------|------|---------|-------------|
| `hermesCommand` | string | `hermes` | Custom CLI binary path |
| `verbose` | boolean | `false` | Enable verbose output |
| `quiet` | boolean | `true` | Quiet mode (clean output, no banner/spinner) |
| `extraArgs` | string[] | `[]` | Additional CLI arguments |
| `env` | object | `{}` | Extra environment variables |
| `promptTemplate` | string | *(built-in)* | Custom prompt template |
| `paperclipApiUrl` | string | `http://127.0.0.1:3100/api` | Paperclip API base URL |

<a name="source-packages-adapters-hermes-readme--prompt-template-variables"></a>

##### Prompt Template Variables

Use `{{variable}}` syntax in `promptTemplate`:

| Variable | Description |
|----------|-------------|
| `{{agentId}}` | Paperclip agent ID |
| `{{agentName}}` | Agent display name |
| `{{companyId}}` | Company ID |
| `{{companyName}}` | Company name |
| `{{runId}}` | Current heartbeat run ID |
| `{{taskId}}` | Assigned task/issue ID |
| `{{taskTitle}}` | Task title |
| `{{taskBody}}` | Task instructions |
| `{{projectName}}` | Project name |
| `{{paperclipApiUrl}}` | Paperclip API base URL |
| `{{commentId}}` | Comment ID (when woken by a comment) |
| `{{wakeReason}}` | Reason this run was triggered |

Conditional sections:

- `{{#taskId}}...{{/taskId}}` — included only when a task is assigned
- `{{#noTask}}...{{/noTask}}` — included only when no task (heartbeat check)
- `{{#commentId}}...{{/commentId}}` — included only when woken by a comment

<a name="source-packages-adapters-hermes-readme--architecture"></a>

#### Architecture

```
Paperclip                          Hermes Agent
┌──────────────────┐               ┌──────────────────┐
│  Heartbeat       │               │                  │
│  Scheduler       │───execute()──▶│  hermes chat -q  │
│                  │               │                  │
│  Issue System    │               │  30+ Tools       │
│  Comment Wakes   │◀──results─────│  Memory System   │
│                  │               │  Session DB      │
│  Cost Tracking   │               │  Skills          │
│                  │               │  MCP Client      │
│  Skill Sync      │◀──snapshot────│  ~/.hermes/skills│
│  Org Chart       │               │                  │
└──────────────────┘               └──────────────────┘
```

The adapter spawns Hermes Agent's CLI in single-query mode (`-q`). Hermes
processes the task using its full tool suite, then exits. The adapter:

1. **Captures** stdout/stderr and parses token usage, session IDs, and cost
2. **Parses** raw output into structured `TranscriptEntry` objects (tool cards with status icons)
3. **Post-processes** Hermes ASCII formatting (banners, setext headings, table borders) into clean GFM markdown
4. **Reclassifies** benign stderr (MCP init, structured logs) so they don't show as errors
5. **Tags** sessions as `tool` source to keep them separate from interactive usage
6. **Reports** results back to Paperclip with cost, usage, and session state

Session persistence works via Hermes's `--resume` flag — each run picks
up where the last one left off, maintaining conversation context,
memories, and tool state across heartbeats. The `sessionCodec` validates
and migrates session state between runs.

<a name="source-packages-adapters-hermes-readme--managed-instructions-and-resumed-turns"></a>

##### Managed instructions and resumed turns

The local adapter reads `instructionsFilePath` on every run. It sends that
bundle, its relative-reference base directory, and the standard Paperclip API
guidance through Hermes's native `HERMES_EPHEMERAL_SYSTEM_PROMPT` overlay.
Hermes applies this overlay at each model request, including after context
compression. It does not append the overlay to saved user turns. This requires
a Hermes CLI that supports the [documented environment hook](https://github.com/NousResearch/hermes-agent/blob/main/website/docs/reference/environment-variables.md).

Fresh sessions, resumed sessions, and session resets all receive the current
bundle. Edits take effect on the next run; removing the bundle removes it from
the next overlay. The server's session compatibility and conversation generation
checks still control session reuse. A missing or failed resume remains a failed
run and requires an explicit session reset; it does not automatically restart
work. The next fresh run receives the complete current instruction overlay.

The `-q` user turn contains current runtime identity, task/wake context, handoff
content, and the rendered custom `promptTemplate`, if configured. Custom templates
run on every normal wake. `quiet` changes CLI display only. Disabling persistence
uses full fresh-session context even if old session parameters are supplied.

An explicit `HERMES_EPHEMERAL_SYSTEM_PROMPT` in `env` is preserved before the
Paperclip overlay. Hermes gives this environment hook precedence over its profile's
configured personality/system prompt. Put required additional profile guidance in
that explicit environment value or in the managed bundle. Paperclip does not write
Hermes profile files or modify the parent process environment. Existing copies in
old user turns remain in history until Hermes compresses them or the session resets.

Run the credential-free capture-process regression tests with:

```sh
pnpm --filter @paperclipai/hermes-paperclip-adapter test -- src/server/execute.instructions.test.ts
```

These tests verify actual child-process arguments and environment, not provider
billing, model behavior, or measured token savings.

<a name="source-packages-adapters-hermes-readme--skills-integration"></a>

##### Skills Integration

The adapter scans two skill sources and merges them:

- **Paperclip-managed skills** — bundled with the adapter, togglable from the UI
- **Hermes-native skills** — from `~/.hermes/skills/`, read-only, always loaded

The `listSkills` / `syncSkills` APIs expose a unified snapshot so the
Paperclip UI can display both managed and native skills in one view.

<a name="source-packages-adapters-hermes-readme--development"></a>

#### Development

```bash
git clone https://github.com/paperclipai/paperclip
cd paperclip/packages/adapters/hermes
pnpm install
pnpm build
```

<a name="source-packages-adapters-hermes-readme--license"></a>

#### License

MIT — see [LICENSE](https://github.com/wwwww480/Demo/blob/70228221bb0b43c57aadf6152079935ad1c096f3/packages/adapters/hermes/LICENSE)

<a name="source-packages-adapters-hermes-readme--links"></a>

#### Links

- [Hermes Agent](https://github.com/NousResearch/hermes-agent) — The AI agent this adapter runs
- [Paperclip](https://github.com/paperclipai/paperclip) — The orchestration platform
- [Nous Research](https://nousresearch.com) — The team behind Hermes
- [Paperclip Docs](https://docs.paperclip.ing) — Paperclip documentation

---

<a name="source-packages-adapters-hermes-skills-paperclip-task-bridge-skill"></a>

## Paperclip Task Bridge

来源 `packages/adapters/hermes/skills/paperclip-task-bridge/SKILL.md`

---
name: paperclip-task-bridge
description: Create, comment on, update, and list Paperclip tasks from Hermes using scoped Paperclip API credentials.
---

<a name="source-packages-adapters-hermes-skills-paperclip-task-bridge-skill--paperclip-task-bridge"></a>

### Paperclip Task Bridge

Use this skill when a Hermes-originated request needs to create or update Paperclip work directly. This is the Hermes-to-Paperclip direction, separate from Paperclip waking Hermes through the `hermes_local` or `hermes_gateway` adapter.

<a name="source-packages-adapters-hermes-skills-paperclip-task-bridge-skill--required-environment"></a>

#### Required Environment

Configure these in Hermes env/profile secrets, not in prompt text:

- `PAPERCLIP_API_URL` - Paperclip base URL, with or without `/api`.
- `PAPERCLIP_BRIDGE_API_KEY` - a Paperclip agent API key created with `scope.kind = "task_bridge"`.

Optional:

- `PAPERCLIP_API_KEY` - fallback env var for older profiles; it must still contain a `task_bridge` scoped key, never a full agent key.
- `PAPERCLIP_COMPANY_ID` - skips one identity lookup when set.
- `PAPERCLIP_AGENT_ID` - skips one identity lookup when set.
- `PAPERCLIP_RUN_ID` - sent as `X-Paperclip-Run-Id` on mutating requests when Hermes is running inside a Paperclip heartbeat.

Never print or paste API keys. The helper reads credentials from environment variables and only prints response summaries. Do not put a normal claimed agent API key in an internet-facing Hermes runtime; normal keys can use broad same-company Paperclip routes.

<a name="source-packages-adapters-hermes-skills-paperclip-task-bridge-skill--create-a-bridge-key"></a>

#### Create a Bridge Key

Create the key from a board-authenticated Paperclip API session and store the returned token once:

```sh
curl -X POST "$PAPERCLIP_API_URL/api/agents/$HERMES_AGENT_ID/keys" \
  -H "Authorization: Bearer $BOARD_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Hermes task bridge",
    "scope": {
      "kind": "task_bridge",
      "parentIssueId": "00000000-0000-4000-8000-000000000000"
    }
  }'
```

Use `parentIssueId` or `parentIssueIds` when Hermes should only create child tasks under approved work. Use `projectId` or `projectIds` when the approved boundary is a project. A bridge key can create tasks only inside that boundary, can comment/update only bridge-created or assigned issues, and cannot use company-wide issue list/search/read surfaces.

<a name="source-packages-adapters-hermes-skills-paperclip-task-bridge-skill--helper"></a>

#### Helper

Run the helper from this skill directory:

```sh
node ./paperclip-task.mjs --help
```

Commands:

```sh
node ./paperclip-task.mjs list-assigned
node ./paperclip-task.mjs create-task --parent-id "00000000-0000-4000-8000-000000000000" --title "Investigate checkout failures" --description "Capture failing request and root cause."
node ./paperclip-task.mjs comment --issue PAP-123 --body "Found the failing request path."
node ./paperclip-task.mjs update-status --issue PAP-123 --status in_review --comment "Ready for review."
```

`create-task` defaults to assigning the task to the authenticated Hermes agent so the work is immediately actionable. Use `--unassigned` to create backlog work instead. Use `--assignee-agent-id <uuid>` only when the Paperclip API key has permission to assign work to that agent.

For multiline bodies, prefer files or stdin:

```sh
node ./paperclip-task.mjs create-task --title "Write rollout note" --description-file ./task.md
node ./paperclip-task.mjs comment --issue PAP-123 --body-file -
```

<a name="source-packages-adapters-hermes-skills-paperclip-task-bridge-skill--workflow-expectations"></a>

#### Workflow Expectations

- Keep tasks company-scoped by using the company resolved from the scoped agent key.
- Let Paperclip activity logging come from the normal API endpoints; do not write local logs that include credentials.
- Use comments for durable progress.
- Use `update-status` only when the issue has a real disposition: `done`, `in_review`, `blocked`, `todo`, `in_progress`, `backlog`, or `cancelled`.
- Use `list-assigned` before creating duplicate work when the user asks about current Paperclip assignments.

---

<a name="source-packages-adapters-openclaw-gateway-changelog"></a>

## @paperclipai/adapter-openclaw-gateway

来源 `packages/adapters/openclaw-gateway/CHANGELOG.md`

<a name="source-packages-adapters-openclaw-gateway-changelog--paperclipaiadapter-openclaw-gateway"></a>

### @paperclipai/adapter-openclaw-gateway

<a name="source-packages-adapters-openclaw-gateway-changelog--031"></a>

#### 0.3.1

<a name="source-packages-adapters-openclaw-gateway-changelog--patch-changes"></a>

##### Patch Changes

- Stable release preparation for 0.3.1
- Updated dependencies
  - @paperclipai/adapter-utils@0.3.1

<a name="source-packages-adapters-openclaw-gateway-changelog--030"></a>

#### 0.3.0

<a name="source-packages-adapters-openclaw-gateway-changelog--minor-changes"></a>

##### Minor Changes

- Stable release preparation for 0.3.0

<a name="source-packages-adapters-openclaw-gateway-changelog--patch-changes-1"></a>

##### Patch Changes

- Updated dependencies
  - @paperclipai/adapter-utils@0.3.0

---

<a name="source-packages-adapters-openclaw-gateway-readme"></a>

## OpenClaw Gateway Adapter

来源 `packages/adapters/openclaw-gateway/README.md`

<a name="source-packages-adapters-openclaw-gateway-readme--openclaw-gateway-adapter"></a>

### OpenClaw Gateway Adapter

This document describes how `@paperclipai/adapter-openclaw-gateway` invokes OpenClaw over the Gateway protocol.

<a name="source-packages-adapters-openclaw-gateway-readme--transport"></a>

#### Transport

This adapter always uses WebSocket gateway transport.

- URL must be `ws://` or `wss://`
- Connect flow follows gateway protocol:
1. receive `connect.challenge`
2. send `req connect` (protocol/client/auth/device payload)
3. send `req agent`
4. wait for completion via `req agent.wait`
5. stream `event agent` frames into Paperclip logs/transcript parsing

<a name="source-packages-adapters-openclaw-gateway-readme--auth-modes"></a>

#### Auth Modes

Gateway credentials can be provided in any of these ways:

- `authToken` / `token` in adapter config
- `headers.x-openclaw-token`
- `headers.x-openclaw-auth` (legacy)
- `password` (shared password mode)

When a token is present and `authorization` header is missing, the adapter derives `Authorization: Bearer <token>`.

<a name="source-packages-adapters-openclaw-gateway-readme--device-auth"></a>

#### Device Auth

By default the adapter sends a signed `device` payload in `connect` params.

- set `disableDeviceAuth=true` to omit device signing
- set `devicePrivateKeyPem` to pin a stable signing key
- without `devicePrivateKeyPem`, the adapter generates an ephemeral Ed25519 keypair per run
- when `autoPairOnFirstConnect` is enabled (default), the adapter handles one initial `pairing required` by calling `device.pair.list` + `device.pair.approve` over shared auth, then retries once.

<a name="source-packages-adapters-openclaw-gateway-readme--session-strategy"></a>

#### Session Strategy

The adapter supports the same session routing model as HTTP OpenClaw mode:

- `sessionKeyStrategy=issue|fixed|run`
- `sessionKey` is used when strategy is `fixed`

Resolved session key is sent as `agent.sessionKey`.

<a name="source-packages-adapters-openclaw-gateway-readme--payload-mapping"></a>

#### Payload Mapping

The agent request is built as:

- required fields:
  - `message` (wake text plus optional `payloadTemplate.message`/`payloadTemplate.text` prefix)
  - `idempotencyKey` (Paperclip `runId`)
  - `sessionKey` (resolved strategy)
- optional additions:
  - all `payloadTemplate` fields merged in
  - `agentId` from config if set and not already in template

<a name="source-packages-adapters-openclaw-gateway-readme--timeouts"></a>

#### Timeouts

- `timeoutSec` controls adapter-level request budget
- `waitTimeoutMs` controls `agent.wait.timeoutMs`

If `agent.wait` returns `timeout`, adapter returns `openclaw_gateway_wait_timeout`.

<a name="source-packages-adapters-openclaw-gateway-readme--log-format"></a>

#### Log Format

Structured gateway event logs use:

- `[openclaw-gateway] ...` for lifecycle/system logs
- `[openclaw-gateway:event] run=<id> stream=<stream> data=<json>` for `event agent` frames

UI/CLI parsers consume these lines to render transcript updates.

<a name="source-packages-adapters-openclaw-gateway-readme--no-remote-git-contract"></a>

#### No-remote-git contract

Like every Paperclip adapter, this one must treat the local execution-workspace
cwd as the only persistence boundary across runs — no `git push` from runtime
code, no assuming a `git remote` exists. The gateway transport here doesn't
touch the workspace directly, but if you extend the adapter to ship code to
the OpenClaw side, use the round-trip helpers in `@paperclipai/adapter-utils`
(`prepareWorkspaceForSshExecution` → `restoreWorkspaceFromSshExecution`)
rather than reaching for a git remote. See
[`packages/adapters/AUTHORING.md`](../packages/adapters/AUTHORING.md#no-remote-git-contract-cross-run-persistence)
for the full contract and the pinning test at
[`packages/adapter-utils/src/ssh-fixture.test.ts`](../../adapter-utils/src/ssh-fixture.test.ts).

---

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan"></a>

## OpenClaw Gateway Onboarding and Test Plan

来源 `packages/adapters/openclaw-gateway/doc/ONBOARDING_AND_TEST_PLAN.md`

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan--openclaw-gateway-onboarding-and-test-plan"></a>

### OpenClaw Gateway Onboarding and Test Plan

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan--scope"></a>

#### Scope
This plan is now **gateway-only**. Paperclip supports OpenClaw through `openclaw_gateway` only.

- Removed path: legacy `openclaw` adapter (`/v1/responses`, `/hooks/*`, SSE/webhook transport switching)
- Supported path: `openclaw_gateway` over WebSocket (`ws://` or `wss://`)

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan--requirements"></a>

#### Requirements
1. OpenClaw test image must be stock/clean every run.
2. Onboarding must work from one primary prompt pasted into OpenClaw (optional one follow-up ping allowed).
3. Device auth stays enabled by default; pairing is persisted via `adapterConfig.devicePrivateKeyPem`.
4. Invite/access flow must be secure:
- invite prompt endpoint is board-permission protected
- CEO agent is allowed to invoke the invite prompt endpoint for their own company
5. E2E pass criteria must include the 3 functional task cases.

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan--current-product-flow"></a>

#### Current Product Flow
1. Board/CEO opens company settings.
2. Click `Generate OpenClaw Invite Prompt`.
3. Paste generated prompt into OpenClaw chat.
4. OpenClaw submits invite acceptance with:
- `adapterType: "openclaw_gateway"`
- `agentDefaultsPayload.url: ws://... | wss://...`
- `agentDefaultsPayload.headers["x-openclaw-token"]`
5. Board approves join request.
6. OpenClaw claims API key and installs/uses Paperclip skill.
7. First task run may trigger pairing approval once; after approval, pairing persists via stored device key.

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan--technical-contract-gateway"></a>

#### Technical Contract (Gateway)
`agentDefaultsPayload` minimum:
```json
{
  "url": "ws://127.0.0.1:18789",
  "headers": { "x-openclaw-token": "<gateway-token>" }
}
```

Recommended fields:
```json
{
  "paperclipApiUrl": "http://host.docker.internal:3100",
  "waitTimeoutMs": 120000,
  "sessionKeyStrategy": "issue",
  "role": "operator",
  "scopes": ["operator.admin"]
}
```

Security/pairing defaults:
- `disableDeviceAuth`: default false
- `devicePrivateKeyPem`: generated during join if missing

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan--codex-automation-workflow"></a>

#### Codex Automation Workflow

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan--0-reset-and-boot"></a>

##### 0) Reset and boot
```bash
OPENCLAW_DOCKER_DIR=/tmp/openclaw-docker
if [ -d "$OPENCLAW_DOCKER_DIR" ]; then
  docker compose -f "$OPENCLAW_DOCKER_DIR/docker-compose.yml" down --remove-orphans || true
fi

docker image rm openclaw:local || true
OPENCLAW_RESET_STATE=1 OPENCLAW_BUILD=1 ./scripts/smoke/openclaw-docker-ui.sh
```

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan--1-start-paperclip"></a>

##### 1) Start Paperclip
```bash
pnpm dev --bind lan
curl -fsS http://127.0.0.1:3100/api/health
```

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan--2-invite--join--approval"></a>

##### 2) Invite + join + approval
- create invite prompt via `POST /api/companies/:companyId/openclaw/invite-prompt`
- paste prompt to OpenClaw
- approve join request
- assert created agent:
  - `adapterType == openclaw_gateway`
  - token header exists and length >= 16
  - `devicePrivateKeyPem` exists

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan--3-pairing-stabilization"></a>

##### 3) Pairing stabilization
- if first run returns `pairing required`, approve pending device in OpenClaw
- rerun task and confirm success
- assert later runs do not require re-pairing for same agent

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan--4-functional-e2e-assertions"></a>

##### 4) Functional E2E assertions
1. Task assigned to OpenClaw is completed and closed.
2. Task asking OpenClaw to send main-webchat message succeeds (message visible in main chat).
3. In `/new` OpenClaw session, OpenClaw can still create a Paperclip task.

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan--manual-smoke-checklist"></a>

#### Manual Smoke Checklist
Use [doc/OPENCLAW_ONBOARDING.md](#source-doc-openclaw-onboarding) as the operator runbook.

<a name="source-packages-adapters-openclaw-gateway-doc-onboarding-and-test-plan--regression-gates"></a>

#### Regression Gates
Required before merge:
```bash
pnpm -r typecheck
pnpm test:run
pnpm build
```

If full suite is too heavy locally, run at least:
```bash
pnpm --filter @paperclipai/server test:run -- openclaw-gateway
pnpm --filter @paperclipai/server typecheck
pnpm --filter @paperclipai/ui typecheck
pnpm --filter paperclipai typecheck
```

---

<a name="source-packages-adapters-opencode-local-changelog"></a>

## @paperclipai/adapter-opencode-local

来源 `packages/adapters/opencode-local/CHANGELOG.md`

<a name="source-packages-adapters-opencode-local-changelog--paperclipaiadapter-opencode-local"></a>

### @paperclipai/adapter-opencode-local

<a name="source-packages-adapters-opencode-local-changelog--031"></a>

#### 0.3.1

<a name="source-packages-adapters-opencode-local-changelog--patch-changes"></a>

##### Patch Changes

- Stable release preparation for 0.3.1
- Updated dependencies
  - @paperclipai/adapter-utils@0.3.1

<a name="source-packages-adapters-opencode-local-changelog--030"></a>

#### 0.3.0

<a name="source-packages-adapters-opencode-local-changelog--minor-changes"></a>

##### Minor Changes

- Stable release preparation for 0.3.0

<a name="source-packages-adapters-opencode-local-changelog--patch-changes-1"></a>

##### Patch Changes

- Updated dependencies
  - @paperclipai/adapter-utils@0.3.0

<a name="source-packages-adapters-opencode-local-changelog--027"></a>

#### 0.2.7

<a name="source-packages-adapters-opencode-local-changelog--patch-changes-2"></a>

##### Patch Changes

- Add local OpenCode adapter package with server/UI/CLI modules.

---

<a name="source-packages-adapters-opencode-local-readme"></a>

## OpenCode local adapter

来源 `packages/adapters/opencode-local/README.md`

<a name="source-packages-adapters-opencode-local-readme--opencode-local-adapter"></a>

### OpenCode local adapter

<a name="source-packages-adapters-opencode-local-readme--runtime-configuration"></a>

#### Runtime configuration

`prepareOpenCodeRuntimeConfig` stages an isolated OpenCode configuration directory
on the host for both local and remote execution targets. It copies the operator
configuration and applies the runtime provider and permission settings. Its
returned `XDG_CONFIG_HOME` points to that host directory.

For remote execution, `execute` and `testEnvironment` pass the staged directory
to `prepareAdapterExecutionTargetRuntime` as the `xdgConfig` asset. They replace
`XDG_CONFIG_HOME` with the asset's remote destination before running OpenCode.
The helper's cleanup function removes the host staging directory.

---

<a name="source-packages-adapters-pi-local-changelog"></a>

## @paperclipai/adapter-pi-local

来源 `packages/adapters/pi-local/CHANGELOG.md`

<a name="source-packages-adapters-pi-local-changelog--paperclipaiadapter-pi-local"></a>

### @paperclipai/adapter-pi-local

<a name="source-packages-adapters-pi-local-changelog--031"></a>

#### 0.3.1

<a name="source-packages-adapters-pi-local-changelog--patch-changes"></a>

##### Patch Changes

- Stable release preparation for 0.3.1
- Updated dependencies
  - @paperclipai/adapter-utils@0.3.1

<a name="source-packages-adapters-pi-local-changelog--030"></a>

#### 0.3.0

<a name="source-packages-adapters-pi-local-changelog--minor-changes"></a>

##### Minor Changes

- Stable release preparation for 0.3.0

<a name="source-packages-adapters-pi-local-changelog--patch-changes-1"></a>

##### Patch Changes

- Updated dependencies
  - @paperclipai/adapter-utils@0.3.0
