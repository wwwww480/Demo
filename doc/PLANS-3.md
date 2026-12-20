# Plans cited by the research snapshot · 3

[第 1 部分](PLANS.md) · [第 2 部分](PLANS-2.md) · **第 3 部分** · [第 4 部分](PLANS-4.md) · [第 5 部分](PLANS-5.md) · [第 6 部分](PLANS-6.md)

本页保留上游快照的资料。Demo 当前只提供 Claude 与 Codex 的独立代理入口。

- [Cursor production readiness — 2026-10-03](#source-doc-plans-2026-10-03-cursor-production-readiness)
- [Native completion constraint consolidation](#source-doc-plans-2026-10-03-native-completion-consolidation)
- [Native completion final-answer correction](#source-doc-plans-2026-10-04-native-completion-answer-fix)
- [Native hiring and dependency guidance](#source-doc-plans-2026-10-05-native-procedure-guidance)
- [Native connection guidance: audit and eval preparation](#source-doc-plans-2026-10-06-native-connection-guidance)
- [Native connection baseline repair — 2026-10-07](#source-doc-plans-2026-10-07-native-connection-baseline-repair)
- [Waiting and resuming: runtime ownership and evidence](#source-doc-plans-2026-10-08-wait-resume-ownership)
- [Agent API parity for connection configuration](#source-doc-plans-2026-10-13-connection-api-parity)
- [Daytona agents across server upgrades](#source-doc-plans-2026-10-21-daytona-hot-upgrades)

<a name="source-doc-plans-2026-10-03-cursor-production-readiness"></a>

## Cursor production readiness — 2026-10-03

来源 `doc/plans/2026-10-03-cursor-production-readiness.md`

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--cursor-production-readiness--2026-10-03"></a>

### Cursor production readiness — 2026-10-03

The release scope is Cursor CLI `2026.09.26-dd393fe` on macOS ARM64, macOS x64,
and Linux x64 (including Daytona). Qualification uses the explicitly selected
`gpt-5.6-luna[context=272k,reasoning=medium,fast=false]`. Native AskQuestion and
authoritative per-run USD accounting are excluded from certification. Semantic
Paperclip questions remain the supported question path. Unknown usage is unknown.

The proposed release supports authenticated Paperclip tools, semantic questions,
native plan decisions, permission control, rich activity, file delivery, durable
responses, cancellation and warm continuation. The matrix below records the
completed local and fresh Daytona proof for those capabilities.
Accepted planning succeeds while the task waits for explicit user direction.
Acceptance does not start implementation.

Install with `paperclipai runtime setup cursor`. Configure company secret bindings
for `CURSOR_API_KEY` or `CURSOR_AUTH_TOKEN` and select the model explicitly.
Agent is the default mode; Plan and Ask are explicit alternatives. Missing assets,
credentials, model availability and entitlement are diagnosed without substituting
a model. A new managed-login experience is outside this release.

Image-input delivery, detailed native diffs and deeper child transcripts remain
follow-ups. Partial counters are diagnostics; they do not establish measured
spend or enforceable per-run dollar accounting. Native AskQuestion is implemented
defensively but is not advertised or certified. See the
[Cursor capability contract](architecture/runner-cursor-capabilities.md).

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--bounded-declaration-cleanup--2026-10-06"></a>

#### Bounded declaration cleanup — 2026-10-06

The PR audit found duplicated release tuples in Rust descriptor validation,
duplicated model rules in Rust session validation, and independent pins in the
TypeScript profile registry, provider-pack builder, server pack verifier, and
Cursor installation code. `packages/paperclip-runner/acpx-profiles.json` now owns
the release/profile declarations; generated TypeScript and named Rust structs
share them. Following review, all ACPX harnesses now accept any explicit model ID;
the native provider must acknowledge that exact selection before prompting.
The release manifest and generated runtime declarations contain no model names
or model allowlists. Qualification choices live only in evaluation fixtures.
Server admission calls the same resolver. Existing Claude/Grok product defaults
are named separately; Cursor and Codex ACP still require explicit selection.
Cursor closure pins are generated from the existing distribution manifest.
Build and typecheck reject declaration drift, including mismatches with the
Cursor release attestation and installed dependencies.

The former Codex ACP and Pi single-model restrictions are removed, including
the redundant restriction in the developer test-drive UI and server. Provider
rejections and effective-model mismatches still fail without a fallback. Pi and
Copilot remain pending providers; their operator-scoped qualification gates are
unchanged. This change does not claim live qualification of additional models.

All provider versions, digests, and recovery identity fields retain their previous
meaning. A regression check pins the pre-cleanup
Cursor recovery digest. Historical rejection fixtures and evidence keep their
original identities. Cursor launch flags, credential names, and native extension
translation remain provider-adapter responsibilities; generic mode, lifecycle,
permission, and transport contracts retain the earlier cleanup.

This is a source cleanup after the live qualification recorded below. Its checks
do not relabel the earlier package/image as a build of this source, and no further
paid qualification or release is implied.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--final-installed-release-qualification--2026-10-06"></a>

#### Final installed-release qualification — 2026-10-06

This qualification follows the generic mode and provider lifecycle cleanup. Its
frozen application source is `d7b696f9b8f79095233e9e3d56d23e6a6018dd48`.
The public controller packages use source `3d0c9b7761c61eb56628ea1778b1f3ca50fe817f`;
that source adds only a fixture correction. Fixture commits through `646795e8f` change qualification
fixtures and documentation, with no changes to `cli/src`, `server/src`, `ui/src`
or `packages` relative to the frozen application. Historical results below retain
their original source and artifact identities.

The tested public version is `0.0.0-cursor-verify.3d0c9b7761c6`. Cursor CLI
`2026.09.26-dd393fe`, profile v11, patch `paperclip-cursor-usage-v4`, and explicit
model `gpt-5.6-luna[context=272k,reasoning=medium,fast=false]` stayed fixed.
The native distribution/profile digest is
`sha256:2feb50c7b0a317dff454c00115a5bbe4d5c757189691586577be9c80234d477e`.
The resolved build-lock SHA-256 is
`89e5164aa79945655d253f30540c86a620e9df434299af4f1325727dbf5edf47`.
The tracked lockfile was not changed.

| Packaged artifact | SHA-256 |
| --- | --- |
| macOS ARM64 daemon | `816c6603b4ef05ab29cc22a8b6cae9989469a8233bdedc3c97aae22a0c1c6abc` |
| macOS x64 daemon | `372524b322f1200f1708288d0497195477ecf984e21dd32f3ddc2f2038465199` |
| Linux x64 daemon | `d5a22554c922087f122ceeb0e7527529221c41af171b37315469c838dede0288` |
| Public `paperclipai` tarball | `14a96c7de0c20cde231782f54ce0df76c1d6a81512f0c5b38a08ec8e8786631a` |
| Public server tarball | `6e66d37c3ee4d61b66bbc5f2515550a246d8afc8a10b5425c064f5ec3f661d66` |
| Public Daytona plugin tarball | `a6cf4e9070503757be0505d6a1a8df219dca493f801831b3cc1ca83a185d07db` |

The immutable qualification image is
`ghcr.io/paperclipai/paperclip-daytona-runner@sha256:d6259b6bba094702c13fc2283bd85550849c1c53145b656fb2746778f9fa1747`.
Its Linux provider-pack digest is
`sha256:1916578945ba709e00904688792e50bedf505d45d69cc2023a4c95235c86cb18`.
The complete extracted pack passed verification. Anonymous registry inspection
confirmed the published OCI index and amd64 image. This publication does not
publish an npm release or deploy production.

Clean public-package installation passed on macOS ARM64, macOS x64 through
Rosetta, and Linux x64. Normal npm lifecycle scripts ran; Cursor remained absent
until explicit `paperclipai runtime setup cursor`. Setup verified the pinned
closure, and normal resolution launched each platform's packaged daemon without
candidate or asset overrides. The x64 Mac proof covers installation and daemon
startup under Rosetta, not a separate native Intel live campaign. The public
Daytona plugin was built, packed and installed with its own dependencies. Its
version matches the controller packages. Live cells use that installed CLI and
plugin, company secret bindings, ordinary production admission, and the immutable
image. Repository loaders and qualification overrides are absent.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--post-qualification-mainline-reconciliation"></a>

##### Post-qualification mainline reconciliation

Mainline `16b7db35ffa0f9a95913c8cbdeea3d595435691f` was merged after the
frozen campaign. The only conflicts were the fixture catalog count (now 504)
and flow dispatch in `tests/runner-e2e/runner.spec.ts`; both retain the Cursor
coverage and mainline's plan-task cases. The native selected-response consistency
wait remains intact. This reconciliation does not rebuild or relabel the tested
artifacts. Final PR checks validate the combined source separately. Release the
qualified package/image pair above; any later package or image needs release
verification against its own identity.

The first CI run of the merged source lost five workers to simultaneous runner
shutdowns. A single infrastructure repeat recovered four jobs; the remaining
server shard hit a 10-second override in the legacy Cursor sandbox command test.
That unchanged file passed all five cases in a focused local run. The test now
inherits the server suite's existing 15-second limit, as its adjacent explicit
command case already does. Assertions and production code are unchanged. The
shutdowns and timeout remain recorded; they are separate from the live campaign.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--final-live-acceptance-matrix"></a>

##### Final live acceptance matrix

All 18 required cells passed, including cleanup: nine local and nine Daytona.
These are real Cursor sessions through the installed product. Each cell used
the same frozen runtime, explicit model and normal company credential path.
There were 23 attempts; the five failed attempts remain recorded below.

Campaign IDs have prefix `cursor-v11-final-d7-installed-`, followed by
`<environment>-<case>-<attempt>`. The table gives the passing attempt number.

| Case | Local | Daytona | Cleanup |
| --- | --- | --- | --- |
| `hello-complete` | Pass (02) | Pass (01) | Both passed |
| `file-edit-validate` | Pass (01) | Pass (01) | Both passed |
| `structured-question-restart-resume` | Pass (01) | Pass (01) | Both passed |
| `native-plan-reject-revise-accept` | Pass (01) | Pass (01) | Both passed |
| `native-plan-cancel` | Pass (02) | Pass (01) | Both passed |
| `native-write-deny-reconnect` | Pass (03) | Pass (01) | Both passed |
| `pending-permission-stop` | Pass (01) | Pass (01) | Both passed |
| `warm-three-turn` | Pass (01) | Pass (02) | Both passed |
| `pending-permission-provider-loss` | Pass (01) | Pass (01) | Both passed |

Questions survived controller restart and consumed the answer once. Native plans
verified rejection, revision, acceptance and cancellation; accepted planning runs
succeeded while tasks remained open awaiting explicit direction. Denied writes
stayed absent. Stop cancelled the real pending permission and retired owned
processes. Warm continuation preserved three turns and selected persisted replies.
Provider loss expired undeliverable input without automatic mutation replay.
Changed file bytes, validation results and accessible artifacts were independently
verified. Every selected result has complete evidence and no reported evidence
leaks or missing evidence.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--retained-failures-and-bounded-fixture-repairs"></a>

##### Retained failures and bounded fixture repairs

Every paid attempt ran serially with automatic retries disabled. Four local attempts and one Daytona attempt remain failed; none is relabeled or removed:

- `local-hello-complete-01`: the old task-creation helper expected the removed
  title field. It failed before creating a task or starting a provider. The
  repaired helper uses the prompt-only composer and captures the real creation
  response ID. Its diagnosed repeat passed.
- `local-native-plan-cancel-01`: native cancellation, exact decision delivery,
  terminal task/run state, workspace immutability, and cleanup passed. The model
  inserted `PLAN` into the requested exact summary marker. This remains a
  model/provider behavior failure. One repeat with the identical prompt and
  assertions passed; the repeat does not erase the original failure.
- `local-native-write-deny-reconnect-01`: the provisional task title caused an
  earlier task-naming permission request. The strict fixture waited for its
  exact write command and timed out. Native permission fixtures now create an
  explicit title through Search's public creation action before starting the
  provider. No policy or provider prompt changed. The original full cleanup
  grade remains failed because denial proof was incomplete. Its complete process
  journal was empty, a later identity check confirmed all ten owned processes
  were gone, and the continuous watcher recorded no target mutation.
- `local-native-write-deny-reconnect-02`: the exact write was denied and the task
  became Blocked, but the fixture expected the old Cursor-specific error text.
  The provider lifecycle cleanup correctly emits the provider-neutral diagnostic.
  The fixture now accepts that exact diagnostic and the exact historical one;
  all request, command, turn, terminal, no-replay and no-effect requirements stay
  in place. The original failed cleanup grade remains recorded. Its process
  journal was empty and its continuous watcher recorded no target mutation.
  The subsequent live repeat completed every required assertion and cleanup.

- `daytona-warm-three-turn-01`: all three runs and file updates completed, but
  the fixture stopped its response wait on an earlier deliverable-preparation
  comment. The final marker was persisted 53ms after the final run finished and
  is present with its selected-comment receipt in the retained fallback evidence.
  The original verdict remains failed and cleanup passed. The consistency wait
  now hydrates the native run detail and requires its actual selected comment;
  it cannot substitute a finish summary or a file-preparation message. The
  affected repeat passed with unchanged prompts and continuity assertions.

The shared browser helper also received a review fix for remembered project
selection. Credential-free browser checks create repeated tasks, switch projects,
and verify ordinary and explicit-title creation in standard, planning and ask work modes with
paused agents. All three checks pass without provider runs. Fixture typecheck,
1,627 Vitest checks (one skip), and 128 Node checks passed; the final diagnostic
repair passed 150 focused native lifecycle checks. A failing provider-free search
probe remains retained; the corrected probe scopes the exact phrase to tasks.

The existing seven Runner semantic passes and seven strict accounting failures
remain historical results under their original build identities. This campaign
is the focused 18-cell installed-release selection, not a rerun of the full
catalog. Native AskQuestion and authoritative per-run dollar accounting remain
excluded. Per-run USD remains unknown. The original $100 total budget is bounded
by the existing $25 account-cycle cap plus retained commitments and infrastructure
reservations. The conservative committed/reserved total is $88.080380624, leaving
$11.919619376 unreserved; these are spending bounds, not measured provider spend.

<details>
<summary>Exact result receipts for all 23 attempts</summary>

Each result lives under `tests/runner-e2e/results/<campaign>/<suite>/runner-acpx-cursor/<environment>/<case>/attempt-1/result.json`.
The full campaign prefix is defined above. The SHA-256 identifies the original
result file; later diagnoses do not rewrite its verdict.

| Campaign suffix | Verdict / cleanup | Result SHA-256 |
| --- | --- | --- |
| `local-hello-complete-01` | failed / passed | `59d8dc9194ee74fe1cd9827103f2734abb5e14d81232280d80ffdb5f6dede9e7` |
| `local-hello-complete-02` | passed / passed | `e4c0839d417ee7de3d79d5c5898d7ad05fbe1c66103979cdea470a422ec1a0d2` |
| `local-file-edit-validate-01` | passed / passed | `d45f3b2975c9ac359e969940b2209f47096cfdcebd3302c6ab42d1933e1df351` |
| `local-structured-question-restart-resume-01` | passed / passed | `0ad49f9833236998b597a245de05ca7c05208865c0c5f50d944607b07242b2f9` |
| `local-native-plan-reject-revise-accept-01` | passed / passed | `07d83d372061894812e6751679fa4f3dfb1754989aaa63a4ca6828578504ca91` |
| `local-native-plan-cancel-01` | failed / passed | `dd22d0cfd3366fbebf041807401d16ff327e92b05e08521b220613df68fc2b1e` |
| `local-native-plan-cancel-02` | passed / passed | `a4b06aefec7570af8f818e2a2705f100e10f2e8bd26fa5a500e25a6f7dc85c11` |
| `local-native-write-deny-reconnect-01` | failed / failed | `aa27b5df8b1220dfa936934666c708f899d663d2b1c3a15faf19de3842af4c4d` |
| `local-native-write-deny-reconnect-02` | failed / failed | `066dbfef92e151b87c31a62f6a8f825af0bbcab8d791b4c0aa448e30e90e3066` |
| `local-native-write-deny-reconnect-03` | passed / passed | `33f8fedad38789d37874e7622e7bcb15227fa2412b8aa2b6ef919a03d3903988` |
| `local-pending-permission-stop-01` | passed / passed | `b8101e2155f4b6bce481ee0cddb6b1c34af71dbe20798081d8821eef2dc4fbe2` |
| `local-warm-three-turn-01` | passed / passed | `65c64e282ef0cb667c89b329c4b0f22104fd0d12c811aa450638bd093d04f2b5` |
| `local-pending-permission-provider-loss-01` | passed / passed | `f8e7dc15fa051081f38f5a08292eeec7c83713964b9fb26304a5a9d2dd6edfb5` |
| `daytona-hello-complete-01` | passed / passed | `787dd287c2d29350b9ad8e48fee73bdaecbdd059342bed44bc9304e5965bbe01` |
| `daytona-file-edit-validate-01` | passed / passed | `bdb575c04162a1a24fc6354a2a284fb156665ea02de2e69be7c250bd211a2bf5` |
| `daytona-structured-question-restart-resume-01` | passed / passed | `d72536f01147e8b7b77c1e82ed34c0faf0c99176700f7c101c95b0b5665d01df` |
| `daytona-native-plan-reject-revise-accept-01` | passed / passed | `3cdb6ef262788f949d44d7d1b84c258d0494968949fb6c010c4496cc07442e5e` |
| `daytona-native-plan-cancel-01` | passed / passed | `48190c0c3338c741aac319cd356dacfe1af011f8bdcea6fbf10d571fe6110211` |
| `daytona-native-write-deny-reconnect-01` | passed / passed | `d89dd8794c5866c3612ab9a60f023dd136740a8525fd0c93feacc7bd0e17f90a` |
| `daytona-pending-permission-stop-01` | passed / passed | `fc7aae403d32d1a587c4caf711bf9cba61cb7206f8c24bfac02175293874ce07` |
| `daytona-warm-three-turn-01` | failed / passed | `528145330b803d21dc25937d3ef768c6dda3bb6583ba35030d69112e8cefbe1a` |
| `daytona-warm-three-turn-02` | passed / passed | `e3e3c295714679ee5e7040f52ebeaf95e9f860bde1b5698fbd2566588a0e161a` |
| `daytona-pending-permission-provider-loss-01` | passed / passed | `e9d15896ae5fe72e239b4fff8dd4fc8743eb309fef084ad46275e681671f7821` |

</details>

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--historical-merge-readiness-refresh--2026-10-05"></a>

#### Historical merge-readiness refresh — 2026-10-05

The branch incorporates mainline `72ff3a9f2` without replacing the qualified
Cursor CLI, profile v11, patch or explicit model. Mainline's newer Codex, Claude
and OpenCode pins remain intact. Its global sandbox Cursor CLI is separate from
the native provider's verified 2026.09.26 distribution. Mainline completion
feedback keeps current, company-scoped document links and blocker guidance;
Cursor's explicit final-response format still takes precedence. Both regression
suites are retained. The combined Runner fixture catalog contains 492 cases.

The combined-source recursive typecheck and full build passed. Completion
feedback passed nine regression tests; native completion source/build contracts
passed 128 tests; token gates passed. Runner fixtures passed 90 files and failed
one cleanup timing test. An unchanged isolated repeat reproduced its 100ms race.
The test now waits for the intended inspection failure before releasing its
child; all 13 tests in that affected file passed. Both failed attempts remain
recorded. This changes fixture synchronization, not production cleanup behavior.
The full default suite and fresh final-head CI/review gates run before merge.

The resolved dependency lock for this combined source has SHA-256
`d3c4cffe7d127d99789cf354c5275246526f5396d2a86ce0d387352f68a2394b`.
The image build verifies that digest before installation. The repository lockfile
matches mainline because Actions owns lockfile updates. The artifact and live
qualification identities below remain historical; they are not relabeled as
new builds. A later release must assemble and verify matching packages and images
from its release source. Merging this PR does not publish or deploy that release.

An additional manual trial used the ordinary installed public package on macOS,
the real local Cursor ACP executable and normal encrypted company credentials.
Cursor generated a 1,777-byte counter page, validated it, registered its deliverable
and finished the task through authenticated tools. The task and run reached
`done` and `succeeded`. Independent download matched the workspace bytes and
SHA-256 `0db0ddc7bcd33aed5fe7e74b2551f1c13403d3a6175239f544cab9a45ad0891e`.
The page rendered in the browser and incremented from 0 to 1 to 2 without console
errors. Native approval requests were approved through Paperclip. The reviewer
did not create or edit the page. This trial uses the previously qualified public
package; it is additional live proof, not a new certification identity.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--historical-qualified-release-candidate--before-generic-cleanup"></a>

#### Historical qualified release candidate — before generic cleanup

Cursor admission is enabled in [PR #15075](https://github.com/paperclipai/paperclip/pull/15075).
All ten local and ten fresh Daytona gates passed, including cleanup. The final
ordinary installed-product local and Daytona smokes also passed. Pi and Copilot
remain gated. Production merge and deployment are separate actions; the PR must
have green final-head checks before merge.

The frozen native runtime is `d0b90756e3abe9e7516caded784036f01e76ad25`. Cursor
profile v11, patch `paperclip-cursor-usage-v4`, CLI and exact Luna model remain
fixed. The native command digest is
`sha256:2feb50c7b0a317dff454c00115a5bbe4d5c757189691586577be9c80234d477e`;
the ACPX patch SHA-256 is `bd5393058a218040d217fa85449d59a6f30507de54cd645bf0ef21422823f85e`.
Promotion and matching provider packs use source
`630ed8613191b6875ad448ecdfe067089f3696d9`. The public controller includes the
installed-readiness repair at `2684979803dee739563eb6db9e6137c3755dd320`.
All three source daemons and all three Cursor native closures match the qualified
artifacts byte for byte. Release assembly re-signs copied macOS daemon inodes;
the table below records the resulting packaged hashes. These source roles do not replace historical identities.

| Required case | Local proof | Fresh Daytona proof |
| --- | --- | --- |
| Completion through authenticated tools | `hello-complete-01`: pass, cleanup pass | `hello-complete-01`: pass, cleanup pass |
| File edit, validation and registered download | `file-edit-validate-02`: pass, cleanup pass | `file-edit-validate-01`: pass, cleanup pass |
| Semantic question after controller restart | `structured-question-restart-resume-01`: pass, cleanup pass | `structured-question-restart-resume-01`: pass, cleanup pass |
| Semantic plan approval and completion | `plan-approve-complete-01`: pass, cleanup pass | `plan-approve-complete-02`: pass, cleanup pass |
| Native reject, revise and accept | `native-plan-reject-revise-accept-01`: pass, cleanup pass | `native-plan-reject-revise-accept-01`: pass, cleanup pass |
| Native plan cancellation | `native-plan-cancel-01`: pass, cleanup pass | `native-plan-cancel-02`: pass, cleanup pass |
| Denied write after reconnect | `native-write-deny-reconnect-01`: pass, cleanup pass | `native-write-deny-reconnect-01`: pass, cleanup pass |
| Stop during pending permission | `pending-permission-stop-01`: pass, cleanup pass | `pending-permission-stop-01`: pass, cleanup pass |
| Three warm turns | `warm-three-turn-01`: pass, cleanup pass | `warm-three-turn-01`: pass, cleanup pass |
| Pending permission followed by provider loss | `pending-permission-provider-loss-01`: pass, cleanup pass | `pending-permission-provider-loss-01`: pass, cleanup pass |

Local identities start `cursor-v11-d0b907-local-`; remote identities start
`cursor-v11-d0b907-daytona-`. Results are under
`tests/runner-e2e/results/<identity>/<suite>/runner-acpx-cursor/<environment>/<case>/attempt-1/result.json`.
The local file repeat uses controller/fixture 473206; the other local cases use
5e6c16. The remote semantic plan repeat and native decision case use 473206;
remaining remote cases use AFE diagnostics. All use the frozen native runtime.
Automatic retries are zero. The file gates independently download the registered,
run-attributed attachment and verify its bytes, size and SHA-256.

All seven Runner semantic cases passed with owned processes retired:
`get-task-context`, `context-before-action`, `create-task-document`, `finish-task`,
`request-human-confirmation`, `workflow-context-document-progress`, and
`workflow-governed-wait`. Their identities start `cursor-v11-d0b907-` and end `-01`.
All seven strict scores remain `accounting_failure` for
`provider_budget_coverage_unknown`; per-run USD is null. They are semantic passes
and accounting failures. Native AskQuestion and complete accounting are excluded
from certification.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--exact-final-artifacts-and-ordinary-installation"></a>

##### Exact final artifacts and ordinary installation

| Platform | Final provider-pack manifest digest | Packaged daemon SHA-256 |
| --- | --- | --- |
| macOS ARM64 | `40377a1641a434785109a12895af74dbde4ff978a510b126059039306fdd2e6a` | `33bb9276b4d79be33f77c89a76ab71946808583500c6200a144b324479fbd9d8` |
| macOS x64 | `a7ba83592a05546ca0aa327b188d8c6991b32d764dc02565b78a8102e7ea76d1` | `1bcd1bdc015f15a8321c9564d008284fd105da4f019632ff81ba0c9f75ae28d7` |
| Linux x64 | `6a32a7955c56f7eec26272cde996faa20e678146480ffb95bc909abe25fd0adb` | `34d1b96550669613e91b3df75752164609ddfbeec70ea821e540558f8a96ddb6` |

The final image is
`ghcr.io/paperclipai/paperclip-daytona-runner@sha256:681b56d2e2fcbde12f6677fbd54c617bfcc66df43a02c267bb355d46e16e7caf`.
Its source is 630ed. Publication returned this registry OCI index digest;
independent registry inspection confirmed it. The image's provider-pack file
SHA-256 is `723451cf01d4538693884bc37ece71ff31e64dfc2254e4b8fd5386bf23fb81da`.
The complete extracted tree passed manifest verification before publication.
The public server ships that exact manifest as its expected Linux image identity.
A macOS controller uses its packaged Linux daemon. A mismatched image fails before
provider launch; it does not stage borrowed assets or download a replacement.

The tested public package version is `0.0.0-cursor-verify.2684979803de`.
CLI tarball SHA-256: `e67396bf8baa9d4e2d2298d1064a24f495730e84ac428016ab32554906ca25ad`.
Server tarball SHA-256: `f3dbc5dd00a45bbd668fd23b36bebd069feaa54b2e6209d87618a7037f8583cc`.
The separately installed public Daytona plugin uses the same test version;
its tarball SHA-256 is `e991dfc10804c2ec08c9f0a7ed99b0b59761c2edc4d6fa4e1c8540e23b21ca61`.
Its dependencies are isolated as in the product plugin installer.
The complete resolved build lock SHA-256 is
`70af8ab3d7051c85fc1a55c11e9afe8887d9711232e3c6e97666006562217e5f`.
Repository policy leaves lockfile commits to Actions.

The public verifier passed for 18 packages on the isolated consumer image
`node:24-trixie@sha256:be40f6a87b9b22215ddb20da0a2320a5c6d583fe3ee3b0024d9fa4f05b40c8fd`.
It enabled npm lifecycle hooks, verified the lifecycle sentinel, proved Cursor
was absent after npm installation, ran public pinned setup, verified all three
daemon targets, launched the installed Linux daemon, and passed the installed
Cursor configuration probe. Provider calls were zero. A fresh macOS consumer
installed the same tarballs with normal lifecycle hooks and public setup; its
installed configuration probe also passed without credentials.

| Final ordinary installed smoke | Fixture source | Outcome | Result SHA-256 |
| --- | --- | --- | --- |
| `cursor-v11-268497-installed-local-file-edit-validate-01` | `b9a0180c1a96cf0fd0448cc69d6f47a5de8d258e` | 8/8 matchers, cleanup pass | `26cdd34a8b7c3dc19f0afd3cf94c22e1700bad217d2af92877aeb10dbe1f58bc` |
| `cursor-v11-268497-installed-daytona-hello-complete-02` | `327f6df095d38f0e2213cb4572376e01d4629946` | 6/6 matchers, cleanup pass | `7f2f23d1c5dec8e030866781cc09e06990d5149758c0d467df49e63366b29dd1` |

These launch the actual installed `paperclipai/dist/index.js` from its consumer
root. The server removes qualification admission, native binary paths, provider
pack overrides, repository executables and TypeScript loader injection. Credentials
use company secret bindings. The Daytona plugin is a compiled public npm package
installed through the normal plugin API. Image selection uses the normal
environment configuration surface. Task results were reloaded and inspected.
The local gate verified the registered download independently. Remote cleanup
confirmed destruction of the owned environment lease.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--retained-failures-validation-and-budget"></a>

##### Retained failures, validation and budget

The qualification image was
`ghcr.io/paperclipai/paperclip-daytona-runner@sha256:16c7be3610f45e409f67873dd4bd829f9a1e0e5f017c8826d01db4bb05720f97`.
Its registry push and independent inspection confirmed that OCI index, with Linux
amd64 manifest `sha256:c70f25e76503ce2d9cc1f87ed5a221f8e423f4a45f5519e8aa0581b033be353e`.
Docker's local containerd store uses the same index identity; it is not an inferred
registry digest. All twenty matrix cells retain the frozen artifact identities.

Remote semantic-plan attempt 01 failed before a provider call because seven empty
directories were absent from the controller extraction. Every file byte matched
the image; restoring its exact directory inventory passed the unchanged manifest.
The failed result and successful cleanup remain recorded. Native cancellation
attempt 01 lacked a complete terminal observer receipt and failed its cleanup
gate. Independent deletion of its owned sandbox was confirmed. Diagnostic-only
AFE fixture changes retained all proof requirements; attempt 02 passed with
cleanup. This does not establish a product bug fix or erase the original failure.

The first installed remote smoke used the workspace plugin and failed before a
run or sandbox allocation, with cleanup passed. The fixture now validates a public
compiled plugin in its own installed dependency directory; the affected repeat
passed. A separate credential-free public probe exposed a development-only Runner
import in the installed configuration check. The production fix uses the vendored
boundary, and the stronger public verifier and both installed smokes pass.
The final fixture also checks the selected public plugin's release version and all
compiled entries. A credential-free repeat against the exact installed plugin
above passed; missing or mismatched version tests reject stale artifacts. This
adds an admission check without changing the certified plugin or provider behavior.

Promotion checks passed: recursive typecheck, full build, token gates (1,129 files),
Runner contract/replay checks, 164 focused Runner tests, executor/profile/runtime-mode coverage,
56 readiness-probe tests, 5 vendored dependency tests, 29 installed/admission fixture
tests, 56 plan-wait tests, fixture typecheck and 9 UI option tests. The new plan-wait
case preserves valid v11 waits saved with pre-promotion admission metadata;
incompatible profile identities remain fenced. Original failed test attempts are
retained separately from their affected successful repeats. The latest default
local command passed all general groups and 107 serialized route suites, then
failed on a socket hang up in `issue-thread-interaction-routes.test.ts`. The
isolated affected repeat and all remaining 43 suites passed with unchanged source,
completing all 150 serialized suites. The failed command remains failed. No
unrelated route repair was made. Final recursive typecheck passed again. Repeated
assembly exposed a read-only manifest overwrite failure; assembly now replaces
that manifest atomically, and the server copy can replace an existing read-only
inode. Two isolated assemblies preserved all three packaged daemon hashes and the
exact Linux manifest SHA-256/mode. The affected full build and its unchanged
repeat passed. The PR's live
checks show final-head CI; green checks are required before handoff. Historical
verification below retains its original source and outcomes.

The user reconfirmed all remaining work on 2026-10-04 within the original $100 total
ceiling. Prior committed upper bounds total $47.080380624; the remaining envelope
is $52.919619376. Infrastructure reserves total $29, including diagnosed repeats,
normal installed qualification and uncertain allocation. There are 26 recorded
remote attempts and no active paid cells at this checkpoint. The existing $25
Cursor account-cycle cap is counted once, not added again. Reservations are not
measured spend. Per-run Cursor USD remains null.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--source-to-port-map"></a>

#### Source-to-port map

| Source | Destination / decision |
| --- | --- |
| Mainline `dd868ed125cd709506dd9b29fca640a44d580501` | Branch `codex/cursor-production-readiness`; preserve its recovery, completion, and managed warm-directory ownership |
| Combined snapshot `22c78242a4e0c2369fecf0c2dc4e7600fbad6706` | Cursor installation, native isolation/instructions/modes, extensions, tool evidence and partial usage |
| Same snapshot, shared ACP transport | Permission identity, delivery acknowledgement, cancellation, canonical tool lifecycle and recovery-mode binding |
| Same snapshot, controller | Accepted-plan wait proof, status arbitration/commit/recovery, durable cancellation request ownership |
| Same snapshot, Product E2E | Cursor native interactions, active Stop, warm continuity, remote observers and owned cleanup |
| Mainline warm agent-files work | Retained instead of importing the older competing warm-copy implementation; extend its ACP applicability when qualified |
| New public installation work | CLI `runtime setup cursor`, bundled provisioner and default provider-pack assets |
| Pi/Copilot source and campaign | Excluded; existing pending providers retain mainline identities and admission gates |

Historical proofs retain their original profile/build identities. In particular,
the v10 Stop result at source `22c78242` and the earlier plan/warm/Daytona completion
results do not certify this assembled candidate. Strict accounting failures are
preserved; semantic behavior is assessed separately.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--readiness-checklist"></a>

#### Readiness checklist

- [x] Create the branch from the agreed mainline base.
- [x] Port Cursor and necessary shared implementation without replacing newer controller files wholesale.
- [x] Complete targeted tests and make the consolidated branch buildable with admission disabled.
- [x] Ship and verify explicit public runtime setup; npm lifecycle must not download Cursor.
- [x] Include Cursor in ordinary provider-pack and Daytona image builds.
- [x] Verify company secret bindings, exact model diagnostics and Agent/Plan/Ask configuration.
- [x] Preserve successful accepted planning runs as open tasks awaiting explicit user direction.
- [x] Show unavailable accounting explicitly and keep partial counters diagnostic-only.
- [x] Freeze candidate source/profile/patch/pack/image identities and build all three platforms.
- [x] Reconcile the remaining campaign budget; run paid cells serially within the existing account cap.
- [x] Qualify normal setup/completion locally and on Daytona.
- [x] Qualify file editing, independently checked bytes/validation and accessible artifacts on both targets.
- [x] Qualify semantic questions/restart with exactly-once answer consumption on both targets.
- [x] Qualify native plan reject/revise/accept/cancel and correct task/run states on both targets.
- [x] Qualify denied writes and Stop during pending approval, including owned process retirement, on both targets.
- [x] Qualify three warm turns with stable session/workspace/agent-files ownership and no duplicate output on both targets.
- [x] Qualify provider loss, input expiry and actionable errors without mutation replay or false success.
- [x] Run seven semantic Runner cases; retain strict accounting results separately.
- [x] Promote Cursor after the complete local and Daytona matrix; leave other pending providers gated.
- [x] Run contracts/replay, token gates, recursive typecheck, full tests and build; retain failed local attempts and verify affected repeats separately.
- [x] Repeat clean normal-install local and Daytona smokes with qualification and runtime overrides absent.
- [x] Deliver exact identities, capability limits and completed acceptance matrix; prepare focused template-based PR.

Production merge/deployment is a separate final action. Rollback disables new
Cursor admission while preserving records, valid committed plan waits and recovery
inspection.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--consolidation-verification"></a>

#### Consolidation verification

The assembled workspace build and recursive typecheck pass. Focused Cursor
normalization/installation tests, controller settlement tests, CLI setup containment,
and 19 native ACP backend tests pass. The 65 protocol/package contract checks pass.
Full-suite failures remain retained for diagnosis; these narrow results are not a
production certification. All three pinned Cursor distribution closures were
materialized and verified afresh. macOS ARM64 ordinary provider-pack preparation
passed without candidate flags.

The resolved campaign lockfile remains local because repository policy gives
GitHub Actions ownership of lockfile commits. Its SHA-256 is
`70af8ab3d7051c85fc1a55c11e9afe8887d9711232e3c6e97666006562217e5f`;
retain these exact resolved bytes with candidate artifacts and pass their digest
to the immutable image build.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--qualification-preparation-and-demonstrated-repairs"></a>

#### Qualification preparation and demonstrated repairs

Candidate `9ba53fced5de6dabd1e931b7438d9dd118e45f0f` passed local
completion, semantic question continuation, and file-edit/validation Product E2E
cells with the explicit Luna model, serial execution, no retries, and successful
cleanup. Their original campaign identities remain unchanged. Measured per-run
dollar usage is unavailable, not zero. The existing Cursor account-cycle cap is
counted once against the reconciled campaign envelope.

Fresh ordinary provider packs were built for macOS ARM64 and x64; the Linux x64
Daytona image also built successfully. These are preparation artifacts, not a
completed release certification.

Public-package inspection found that setup derived the standalone runner layout
when embedded in the server's vendored layout. The provisioner now selects its
contained public asset root explicitly and rejects an unbundled source invocation.
Three containment checks pass. `node scripts/verify-cursor-npm-install.mjs`
packages the actual public CLI/server dependency graph and verifies installation,
enabled npm hooks, explicit setup, and the installed Cursor execution closure in
an isolated consumer. It retains evidence under its printed temporary directory
and makes no model calls. npm hooks may fetch normal platform dependencies;
Cursor provisioning must remain absent until the public setup command runs.

The new explicit-only `native-provider-loss` Product E2E suite covers the missing
transport-loss gate locally and on Daytona. It loses only the observed per-turn
run owner while a native mutation is awaiting permission, then requires a visible
failed run, an unanswerable stale approval, an open task, no automatic replay,
no changed target, and retirement of the owned process tree. The remote fault uses
a Linux pidfd bound to the retained start ticks and boot ID.

The initial full test run retained resource/startup failures. Targeted reruns
passed 43 boundary/file-handoff checks, 196 real-runner checks, and 1,742 of 1,744
remaining server checks. The two remaining assertions compare macOS `/var` aliases
against canonical `/private/var` paths; no unrelated test repair is ported.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--historical-candidate-and-qualification-checkpoint"></a>

#### Historical candidate and qualification checkpoint

The runtime candidate is `ccae835581923876ad5ac0ef12bf763e54958db9`,
rebased onto mainline `569c7203aa24b95440682983ce7940ba1d4247bd`.
Commit `d3dd596c77a9032da639201f1b05dc6891479e68` changes only verification
fixtures: public-install probing and the provider-loss oracle/admission. It does
not change the candidate runtime. Product results retain their runtime source and
catalog fingerprints; the verification commit is an additional harness identity.

Cursor profile v11 binds command digest
`sha256:2feb50c7b0a317dff454c00115a5bbe4d5c757189691586577be9c80234d477e`.
The native patch remains `paperclip-cursor-usage-v4`.
The ordinary macOS ARM64 pack digest is
`sha256:7443adb3ab1d2fbd7081532923bcc6eaf8d9f511aff22fac6836c647ac6a3c8e`.
Both macOS targets were built with official standalone Node 24.21.0; the x64
daemon also executes under Rosetta. Linux image preparation retains its own
manifest identity; the remotely pulled digest must be recorded before a live cell.

| Required behavior | Local candidate result | Daytona candidate result |
| --- | --- | --- |
| Ordinary installation and completion | Public setup/closure verified; final full verifier and normal product smoke pending | Pending |
| File editing, validation, accessible artifacts | Earlier `9ba53f` preflight passed; assembled-candidate repeat pending | Pending |
| Semantic question with controller restart | Passed `structured-question-restart-resume-01` on `ccae835` | Pending |
| Semantic plan acceptance | Passed `plan-approve-complete-01` on `ccae835` | Pending |
| Native reject, revise, accept | Passed `native-plan-reject-revise-accept-01` on `ccae835` | Pending |
| Native plan cancellation | First attempt failed during fixture migration/startup before Cursor ran; affected repeat pending | Pending |
| Denied write and pending-permission Stop | Pending | Pending |
| Three warm turns | Pending | Pending |
| Owned provider loss with pending permission | Passed `pending-permission-provider-loss-03` with clean retirement, stale-answer refusal, blocked open task, failed run, and no mutation | Pending |

All attempts are serial and have zero automatic retries. The original campaign
envelope has $52.919619376 remaining after its prior committed upper bound.
The existing $25 Cursor account-cycle cap is counted once; per-run USD is null.
Remote runtime estimates and reservations remain separate from missing model spend.

The seven authored Runner cases remain byte-identical to eval revision
`08ae9d4a231e52fc54af0821564cded3d3ec7f37`. A fingerprinted diagnostic
overlay binds the v11 profile and adds a closed projection of durable delivery
receipts for failure diagnosis. The strict accounting grader remains unchanged.
Successful semantic checks do not make an accounting-failure score green.

The canonical-temporary-path full local test rerun accumulated startup, filesystem,
and timing failures under host contention. It was interrupted before completion;
the partial log is retained. Earlier recursive typecheck, build, contracts/replay,
token gates, and focused runtime checks passed. Full CI and the complete acceptance
matrix are required before promotion. Cursor production admission remains disabled.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--review-blockers-and-mainline-integration"></a>

#### Review blockers and mainline integration

The branch now preserves mainline `2a8a99e4a`, including stock-harness cleanup
checks and the updated skill semantic contract. Earlier candidate results retain
their original source identities; this rebase requires fresh artifact identities
and affected qualification.

Two production blockers found by review were repaired. Unsupported Cursor targets
omit the provider field rather than hashing an undefined field that disappears
when the manifest is written. Disk JSON round-trip digest checks cover all three
supported targets, Linux ARM64, and Windows x64.

Accepted-plan proof reads now budget 1,000 control events and 20,000 tool-progress
events separately, retaining every event hash and the terminal event. A single
bounded read includes an overflow row and fails closed beyond either budget.
Historical unbound committed proofs retain their original event selection and
1,000-row limit. Long-plan tests also reject foreign tools, changed sessions,
tampered digests, and progress after completion; no later work is hidden by
removing progress from the proof.

The first new denied-write attempt retained a native permission for a different
command: Cursor escaped the literal's underscores. The original target stayed
absent and the observed process tree retired, but the exact command/denial gate
correctly failed. The fixture now uses a hyphenated literal while retaining exact
command digest, tool, request, run, and turn checks. This changes the fixture
identity and does not qualify the failed attempt retroactively.

CI found an imported editable-default question test without its corresponding
contract. Editable defaults are outside this Cursor release and their partial
import was removed instead of extending all question surfaces. Cursor question
handling and plans remain intact. Configuration rejects unavailable Pi/Copilot selections explicitly, preserving
the selected provider and model rather than substituting Claude. Cursor retains
its explicit model and mode selection.

At source `ae24f0981221dc0b5694120f9bb46ff6c8859e07`, all CI build,
typecheck, Rust, unit, and browser jobs passed. Automated review found a remaining
provider fallback and a build-timeout test reading an excluded Pi file. Both are
repaired with focused coverage; no Pi implementation was added.

The `cursor-v11-ae24f0-local-native-write-deny-reconnect-01` attempt delivered
the exact Reject once, observed no target mutation, and retired the owned process
tree. Its original result remains failed: the fixture incorrectly required a
failed native tool and a subsequent Stop. Cursor reported transport completion
and ended the turn; Paperclip correctly failed missing semantic finalization and
kept the task unfinished. The repaired oracle preserves exact request/tool/turn/
command identity, delivered rejection, all six independent samples, a complete
continuous watcher, and actual process retirement. It additionally requires the
correlated terminal and the failed semantic finalization. It does not certify
operator cancellation; pending-permission Stop remains a separate required gate.
The affected live denial repeat passed on the frozen candidate below.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--frozen-v11-checkpoint-5623ff9505a8284301dd5cbd20e07f3c0596355f"></a>

##### Frozen v11 checkpoint: `5623ff9505a8284301dd5cbd20e07f3c0596355f`

All ten required local Product E2E cells passed with cleanup, including exact
write denial, pending-permission Stop, warm three-turn continuation, questions
after controller restart, native plan revision/acceptance/cancellation, and owned
provider loss. The denial's first attempt failed during PostgreSQL bootstrap;
its second attempt passed. Other local cells passed on their first attempt.

All seven authored Runner semantic cases passed with independent owned-process
retirement. Strict accounting failed all seven cases with
`provider_budget_coverage_unknown`; per-run USD remains unavailable. Definitions
retain provenance to eval revision `08ae9d4a231e52fc54af0821564cded3d3ec7f37`.
Latest-head CI completed with 53 successful and four skipped checks. Greptile
reported 5/5. An unchanged chat timing failure was diagnosed and rerun once.

The actual Linux image is
`ghcr.io/paperclipai/paperclip-daytona-runner@sha256:b5d4a95d7b4c2291a3a133afdf475846569e16588e4ae9f4bb6fde326756946c`.
Its entire extracted provider pack was verified, and anonymous registry access
was confirmed. All three platform packs bind source `5623ff` and Cursor v11.

The first Daytona attempt failed before remote allocation during local database
bootstrap. The second timed out in sandbox allocation before Cursor started;
its original cleanup failure remains recorded. Subsequent ownership-filtered
inspection found no sandbox for that run. A bounded infrastructure-only probe
started this exact image in under one second and confirmed deletion of its
verified allocation. That establishes current allocation health, without
retroactively qualifying the failed attempt or establishing its cleanup receipt.

The harness now retains its owner-only private recovery database when process
or remote cleanup is unconfirmed. This repairs the demonstrated loss of the
failed-create journal after the controller exited. It changes the harness only;
the provider packs, daemon, and Linux image remain frozen at `5623ff`. Remote
qualification and promotion are still pending.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--demonstrated-remote-blockers-after-allocation-recovered"></a>

##### Demonstrated remote blockers after allocation recovered

The third remote denial attempt reached the native request and delivered the
exact rejection. The target stayed absent and the remote process observer proved
retirement. Its overall result remains failed: Cursor announced an empty read
card before streaming the bootstrap file path, and the strict single-file proof
could not attest that origin. The controller then applied generic missing-result
recovery after the denied turn ended, making two failed session-resume attempts.

The blocker repair completes only an entirely empty pending read origin from a
full single-path shape update before execution progress. Every attested notice
retains that same digest; late, changed, multi-path, and unsafe input stays
unproven. This changes passive evidence, not provider permissions or file access.
Committed Cursor permission declines followed by a completed turn without a
semantic result now fail the run once, block the unfinished task, and assign recovery to
the operator with no automatic wake. Other missing-result recovery remains intact.
The decision proof binds company, agent, run, turn, normalized session, source,
request, and strict event order. It does not assert response delivery or absence
of effects; those remain separate live requirements.

Focused verification passed: 534 controller tests, 43 Cursor runtime tests, and
43 fixture evidence tests, plus affected typechecks. The provider CLI pin,
native patch, and command/profile digest remain unchanged; the candidate source
and Node pack identities must be rebuilt before repeating affected qualification.

The first local repeat at `c45cf9` confirmed the named permission-declined failure
without another provider attempt. It remains failed because the fixture expected
In Progress while canonical failure recovery projected Blocked. The release
contract now requires Blocked for the new explicit permission-declined failure;
historical generic missing-result evidence retains its prior status contract.
Exact delivery, a single terminal, absent effects and process retirement remain
mandatory. A reproduced Stop-precedence race is also repaired: acknowledged
operator and reassignment cancellation wins over the new typed decline error.
The frozen v11 runtime packs and image remain at `c45cf9`; these follow-up changes
touch the controller and harness only, and their distinct source identity is
recorded with subsequent results.

Review found three recovery gaps. Permission-decline lookup now scopes the query to the exact turn, session and runner before applying its event budget, so earlier turns cannot hide a committed denial. Cleanup retention reads raw results before packaging and records resource admission before any test provisioning; an unpublished result or worker crash can no longer discard uncertain allocation state. Confirmed pre-allocation bootstrap failures retain their original classification without an invented cleanup failure.

The second local denial repeat passed its behavioral and cleanup assertions but failed a browser assertion because the Blocked status label includes the current blocker count. The assertion now checks the actual Blocked status while allowing that displayed count. This failed attempt retains its original result; the affected repeat remains required.

Review-fix verification passed: 538 controller tests and 38 fixture tests, server and fixture typechecks, and production verification of the actual Linux pack. The first controller test invocation hit sandbox denial for its default checkpoint directory; the isolated-home repeat passed. The immutable c45cf9 qualification image is `ghcr.io/paperclipai/paperclip-daytona-runner@sha256:1344d8168f15b8c1102ffbf60bf518f278b1804c9672135fb7f10642499e70ec`. All three actual platform packs now bind runtime source c45cf9.

Both affected local repeats passed on runtime c45cf9 with controller/harness df1c65. The first new Daytona denied-write case also passed, including a completed read attestation, exact delivered denial, no automatic resume, continuous absent effects, owned retirement and confirmed sandbox deletion.

Remote Stop reached the exact pending-callback cancellation and stale-answer refusal, with a complete remote no-effect watcher and an empty final process journal. Its overall result remains failed: the flow also applied a local API-PID identity check to remote execution, where the controller-command PID legitimately becomes the sandbox runner PID. The repaired flow uses local PID tracking only for local execution. Remote proof still requires the same company/run/lease/sandbox, root boot/start-tick identity, retained descendant journal and continuous watcher. No remote retirement requirement is removed. The failed case and private recovery journal remain retained; only Stop is repeated before continuing the remaining cells.

The affected remote Stop repeat passed. Remote warm three-turn continuation and normal completion also passed with cleanup. The first remote file case verified exact bytes, successful validation, an accessible registered deliverable and final task/run success. Its overall result remains failed because the automatically generated artifact-preparation comment used the provider-selected file title, which duplicated the completion marker. The fixture now requests the actual filename as its deliverable title and reserves the marker for completion. Exact byte, validation, accessible-output and single-completion checks remain intact; only the file case is repeated before continuing.

A provider-free normal-install probe also exposed a packaging blocker: the earlier npm consumer had a macOS ARM64 daemon in the universal server package and could not launch it on Linux (exec-format exit 126). Explicit Cursor provisioning itself passed, but that does not certify the installed product. Release packaging must include verified platform-specific daemons for all three promised targets and select the correct bundled daemon without an override. This release fix and the final installed product smoke remain required.

The remote file repeat and semantic question/restart case passed with cleanup. The
next semantic-plan approval case remains failed. The controller admitted its
completion report, but returning feedback to the provider's pending semantic
tool call was rejected. Shutdown did not prove a settled provider checkpoint;
the identity fence correctly prevented recovery. The failure is retained and is
not counted as a successful planning continuation.

Evaluation also found that the shared app-server checkpoint parser discarded
Cursor's observed mode. It now preserves Agent/Plan/Ask, with round-trip and
mismatched-mode recovery tests. Missing historical mode bindings remain fenced.
Retired provider tool callbacks have a closed diagnostic category; private
provider text is never copied into error identity. Remote checkpoint failures
now distinguish unconfirmed exit, unsettled turns and mode binding through
closed categories without weakening admission.

Public release packaging now selects the daemon beside its own compiled module,
including the server's vendored layout, and verifies its actual executable
architecture. Release assembly requires one source revision and all three
independently built daemons. Run
`pnpm --filter @paperclipai/paperclip-runner stage:release-binaries /path/to/manifest.json`
with a JSON manifest containing `sourceRevision` and `platforms`, whose exact
keys are `darwin-arm64`, `darwin-x64`, and `linux-x64`; each entry contains an
absolute artifact `path` and `sha256:<64 hex digits>` digest. Assembly verifies
all inputs before staging and records source and packaged hashes in
`dist/bin/release-manifest.json`. Rebuild the server after assembly so its
vendored distribution contains the entire verified platform set. The ordinary
public-install verifier requires this manifest at an ancestor of the current source, requires unchanged Runner source since
that frozen runtime, and checks all three packaged identities before launching the normally resolved Linux
daemon. The actual installed task smoke remains a separate required gate.

Focused repair verification: 42 checkpoint/binary-selection tests, nine durable
provider-state tests, 43 sidecar tests, and three closed Rust diagnostic tests
passed. The first sidecar invocation timed out in the sandbox; the unrestricted
local IPC repeat passed. Runtime source changed, so the next affected live
attempt requires refreshed platform packs and Linux image identities. Existing
results retain their original runtime/controller identities.


The rebuilt d0b907 runtime passed all ten local Product E2E workflows with confirmed cleanup. Controller/harness source for those results is 5e6c16. Its seven Runner cases also passed every semantic check with owned processes retired; all seven strict accounting results remain failures (`provider_budget_coverage_unknown`, per-run USD unknown). The exact attempt identities are `cursor-v11-d0b907-local-<case>-01` and `cursor-v11-d0b907-<runner-case>-01`. No automatic retries were used.

Review then repaired the installed server's independent daemon lookup to use the Runner's verified platform selector. The public npm probe now verifies both selectors agree. Harness diagnostic retention follows the final verdict and preserves incomplete publication; remote-admission uncertainty is marked only for Daytona. The file gate now additionally downloads the registered run-attributed artifact and verifies its exact bytes and stored hash. The earlier local file result retains its original oracle and identity; an affected repeat is required for the new download proof. These repairs do not change the frozen Runner source.

The d0b907 Linux qualification image built successfully and its extracted provider pack passed manifest and command verification. Publishing `ghcr.io/paperclipai/paperclip-daytona-runner:cursor-qualification-d0b90756e3ab` was rejected by automatic approval review because explicit authorization for that payload and registry destination is required. The image remains local at `sha256:16c7be3610f45e409f67873dd4bd829f9a1e0e5f017c8826d01db4bb05720f97`; an approval request is pending. The fresh Daytona matrix has not started. Production admission remains disabled.

The current public npm proof is `/tmp/cursor-public-npm-install-473206.log`; its provider-free report remains at the task-owned consumer root printed there. The file-download repeat is `cursor-v11-d0b907-local-file-edit-validate-02`, with status and cleanup passed. The seven Runner proof summary is `/tmp/cursor-production-20261003/runner-results/semantic-summary-d0b907.json`. Private provider traces and databases are not published.

At 473206, the explicit Runner protocol, Rust, conformance and replay stages passed. The final authority stage passed 1,851 of 1,852 checks; its single failing test could not start embedded PostgreSQL after five attempts and did not reach its stale-question assertion. That attempt is retained at `/tmp/cursor-runner-contract-replay-473206.log`. Repeat only the affected `runner-api.integration.test.ts` stale source-run question case after the full test run releases its databases.

The default full local command stopped after its general-server group: 15,207 tests passed, four failed and 88 were skipped, with one additional suite setup failure. The failures were two embedded PostgreSQL startup errors, socket resets and a 500-request Git-scan join count of 497 instead of 498. All five affected files then passed in isolation (123 tests), including the authority-stage stale-question case. Original failures remain retained. The workspace and serialized groups skipped by the stopped command are being run separately; no passing general-server coverage is repeated. No unrelated source or test repair was made.


<a name="source-doc-plans-2026-10-03-cursor-production-readiness--final-local-verification-at-code-source-473206"></a>

#### Final local verification at code source 473206

All required default Vitest groups were exercised. The original default command
failed in its first group and remains failed in the record. Passing coverage was
completed through its remaining groups and isolated repeats, without rerunning
the already passing general-server cases:

- General-server: 15,207 passed in the original run; all five affected files passed
  in the diagnosed isolated repeat (123 tests). This includes the authority-stage
  stale-question assertion that previously failed during database setup.
- UI: 7,282 passed. CLI: 504 passed initially; the one worktree-seed PostgreSQL
  startup failure passed in isolation.
- Shared and skills-catalog groups passed. Database: 116 passed initially; both
  migration startup failures passed serially with other database groups idle.
- All nine remaining default adapter/plugin projects passed with two workers.
- All 150 serialized route/auth files were exercised. The earlier built-in-agent
  socket-reset case passed during resumption. Two later cross-company socket/
  timeout failures passed in the final isolated repeat. Their original failed
  records remain retained.
- Runner protocol, Rust, conformance and replay checks passed. The authority
  stage's one database-startup failure was covered by the passing isolated
  stale-question test; its other 1,851 checks passed in the original stage.

No unrelated source or test repair was made. Targeted final logs are
`/tmp/cursor-targeted-failures-473206.log`,
`/tmp/cursor-cli-seed-repeat-473206.log`,
`/tmp/cursor-db-migration-repeat-473206.log`, and
`/tmp/cursor-route-repeat-473206.log`. The exact resumed coverage is recorded in
`/tmp/cursor-production-20261003/workspaces-b-remaining-summary-473206.json` and
`/tmp/cursor-production-20261003/serialized-remainder-summary-473206.json`.

The remaining critical path is unchanged: approve the exact qualification-image
registry publication; qualify the frozen candidate on Daytona; apply Cursor-only
production admission; assemble and verify the final package/image combination;
run the real installed task smoke without qualification overrides; then prepare
the PR for production review. Native AskQuestion and complete per-run dollar
accounting remain excluded. Production merge/deployment remains a separate action.


<a name="source-doc-plans-2026-10-03-cursor-production-readiness--provider-neutral-mode-boundary-2026-10-05"></a>

#### Provider-neutral mode boundary (2026-10-05)

The pre-release implementation put `CursorMode` / `cursorMode` into shared Rust,
native execution, sidecar and recovery contracts. The production port now carries
an opaque bounded `mode` identifier through those contracts. Rust does not define
Cursor's Agent/Plan/Ask vocabulary or enforce Cursor-only mode selection.
The provider mode capability registry delegates supported values, defaults, native
translation and acknowledgement to the Cursor adapter. Other adapters must qualify
mode support before registering it; unsupported selections still fail before a
provider prompt. Product configuration remains `acpxSessionMode` with Agent as the
Cursor default. Session lifecycle and permission policy remain separate controls.

Exact mode equality remains part of the immutable session key, observed identity,
warm continuation, suspension checkpoint and controller recovery checks. Generic
transport tests also cover non-Cursor identifiers such as `architect` and
`custom/build`. Missing or changed observed modes cannot recover an existing
mode-bound session. The pre-release `cursorMode` input and checkpoint format is
fenced rather than silently converted or defaulted. Only inspection of an already
committed accepted-plan wait may read its old field. That path verifies the original
unchanged acceptance proof and preserves task history; it cannot admit a new wait
from an old field. A regression covers both preservation and attempted rewriting.

Validation of the updated source: recursive typecheck, full build, all Rust Runner
checks (646 passing test invocations, including conformance/replay repeats), 254
focused Runner TypeScript tests and 584 focused server tests passed. The complete
Runner TypeScript run passed 67 package contracts and 2,587 Vitest cases, with one
failure and ten skips. Its sole failure selected a preserved pre-release daemon
from the old three-platform staging directory: that daemon expected OpenCode
1.18.32, while current source expects 1.18.34. The historical platform set and
manifest were preserved separately; the current-source daemon remained staged.
The affected case and all 15 ACPX transport cases passed on a focused repeat
against that daemon. The original failed run remains retained. New-head PR checks
and review must complete before merge. No new paid provider cells were run for this architecture change.
Historical live qualification, image, package and review identities above remain
historical evidence and are not relabeled as certification of this new source.
Release assembly must build matching daemon, sidecar and controller artifacts.
Auto-merge is disabled while the updated boundary receives review.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--bounded-provider-boundary-cleanup-2026-10-06"></a>

#### Bounded provider-boundary cleanup (2026-10-06)

The shared ACPX event decoder validates bounded parent-tool identities and the
event's run/turn scope. Native RPC recognition stays in the Cursor adapter before
sidecar emission. The runner's authenticated-run-grant attachment policy is now
an explicit, runner-owned provider capability selected after pinned-profile
validation. Cursor remains the only provider opted into that policy. Its identity,
authority, pending-work and unknown-context-field checks are unchanged.

The controller settles accepted plans and permission declines through a provider
lifecycle adapter. Cursor owns the native method names, mode interpretation,
accepted revision interpretation and qualified-profile recognition. Shared code
owns committed event correlation, delivery acknowledgement, tool lifecycle,
status arbitration, receipt hashes and recovery suppression. No other provider
gains these settlement capabilities. New receipts use `native_plan_wait` and
`planWait`; a separate read-only decoder retains exact committed Cursor receipts,
including the earlier unbound-tool profile. Mixed or relabeled receipt formats
are rejected. Legacy receipts cannot authorize new waits or implementation work.

Historical profile-version compatibility now lives in provider metadata. The
generic live-session handler delegates optional notice validation to a provider
adapter. Cursor's partial counters retain their closed diagnostic format and
never become measured usage or spend.

Focused checks cover normal and historical plan-wait replay, tampering, foreign
scope, unsupported adapters, permission declines, optional diagnostics and Rust
event projection. No new paid provider cells are part of this bounded cleanup.
Historical live results keep their original build identities; new release
artifacts still require matching source and qualification.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--model-selection-and-activity-adapters-2026-10-06"></a>

#### Model selection and activity adapters (2026-10-06)

The bundled ACPX dependency still checked model discovery catalogs after the
Paperclip allowlists were removed. The package now forwards an explicit model ID
unchanged, including IDs absent from the catalog. It does not expand Cursor IDs
into advertised variants. A native selection response must acknowledge the exact
ID. New connections recheck the selected model after session load; rejection,
mismatch, or missing model controls prevent prompting without a fallback.

Fourteen package-level regressions exercise the real installed ACPX manager and
ACP wire with offline provider fixtures. They cover all six adapters, startup,
loaded-session continuation, incomplete catalogs, rejection, missing controls,
mismatched acknowledgements, and Cursor alias handling. These are dependency
integration tests, not paid model calls or new live qualification.

The shared driver and sidecar obtain native tool identity, evidence, and optional
usage projection through provider activity hooks. Cursor owns those hooks and its
partial usage receipt parser. Capability metadata no longer describes Codex or Pi
models as `exact-qualified`. Generic backend fixtures resolve the release profile
instead of duplicating package versions and hashes.

Cursor profile v13 binds the changed ACPX patch. The generator verifies both the
patch hash and the canonical release-attestation digest before emitting TypeScript
and Rust declarations. Historical profile revisions remain decodable, but a new
launch requires current release identity. The pre-manifest recovery fixture keeps
its original profile and digest; committed plan-wait records remain inspectable.
Existing v11 live evidence and platform artifacts retain their original identities
and do not certify this source revision. The PR verification section records the
repository checks and any outstanding release verification for this follow-up.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--apex-review-fixes-2026-10-06"></a>

#### Apex review fixes (2026-10-06)

Apex reviewed `beadd3654bcb1de79c203fb8ddccca714429372b` and returned 3/5
with two release-path findings. Explicit setup now installs the pinned runtime
under the OS account's cache, independently of npm package ownership. Setup and
execution resolve the same closure-keyed path even when the provider has an
isolated HOME. Image-owned assets remain authoritative. Setup must run as the
Paperclip service account; it does not make root-owned private assets public.

Release assembly requires the Linux image manifest and verifies its canonical
payload digest, source revision, ACPX profiles and Cursor version/profile/closure
against current source pins before writing staged assets. The controller also
checks current Cursor identity in both normal and legacy inventories. Rehashing
an old manifest cannot authorize it. These checks use existing release metadata;
they introduce no model catalog or model restriction.

Verification: 12 installer-layout and release-assembly Node checks, 656 ACPX
tests (seven skips), and all 530 native-session executor tests passed. Recursive
typecheck and the full build passed. Initial sandbox runs failed on host IPC and
private runtime-directory permissions; the same suites passed with those host
facilities available. A fresh built provisioner installed the real pinned Cursor
distribution from a read-only public server package layout on macOS ARM64. The
ESM repeat verified the same cache, and runtime admission verified a private
execution snapshot without spawning a provider or sending a model request.
The package stayed read-only and contained no downloaded runtime. Historical
live matrices retain their original identities; these fixes do not certify a
new v13 package/image combination. Follow-up Apex and CI results belong to the
PR head reported by GitHub.

The second Apex pass scored 4/5 and found that the Linux public-install smoke
still used the old package-owned path. Its sandbox now supplies an unprivileged
passwd entry and a persistent account home. Setup and the offline probe mount
the installed package read-only; the probe expects the source-pinned closure in
the account cache. Both npm lifecycle execution and explicit setup must leave
the package without Cursor assets. The 137 release-registry checks pass,
including eight sandbox checks. A focused Linux x64 container run downloaded
the real pinned distribution, repeated setup offline, and verified the private
runtime snapshot with provider HOME redirected. It used no repository mount,
credentials, or model calls. This exercises the corrected installer/cache path;
it is not a new full public-package graph, daemon, or live-provider qualification.

<a name="source-doc-plans-2026-10-03-cursor-production-readiness--mainline-reconciliation-after-apex-2026-10-06"></a>

#### Mainline reconciliation after Apex (2026-10-06)

The merge preserves mainline's revised child-completion wake and finalization
checks together with Cursor's committed plan-wait authority. Provider selection
uses the current shared Select control while retaining Cursor admission and mode
binding. Browser fixtures preserve attachment completion, project focus handling,
and exact creation-response identities; they do not recover task IDs by generated
names. The merged catalog contains both Cursor and connection acceptance cases.

Cursor profile v14 binds the combined ACPX patch: mainline's ACP resource-not-found
response for missing files plus the reviewed exact-model and Cursor lifecycle
changes. It adds no model restriction. TypeScript and Rust release declarations
are regenerated from the existing source manifest. Earlier v11 live results and
v13 Apex results retain their original identities. The merged artifacts still
need their own release qualification before publication.

---

<a name="source-doc-plans-2026-10-03-native-completion-consolidation"></a>

## Native completion constraint consolidation

来源 `doc/plans/2026-10-03-native-completion-consolidation.md`

<a name="source-doc-plans-2026-10-03-native-completion-consolidation--native-completion-constraint-consolidation"></a>

### Native completion constraint consolidation

Date: 2026-10-03. Roadmap item: 2.3. Status: implementation and provider-free calibration; live behavior is unqualified.

<a name="source-doc-plans-2026-10-03-native-completion-consolidation--change-and-comparison-axis"></a>

#### Change and comparison axis

The first slice replaces the repeated final-response procedure in native task constraints with a short requirement to obtain an accepted `paperclip_finish` or `paperclip_block` result and follow that tool's reporting instructions. It removes the extra completion sentence in the Codex/runnerd and direct OpenCode backends. The existing finish/block tool descriptions still own rejection, retry, approval, link/action, explicit wait, and final-response behavior.

The production comparison axis is exactly these three files:

- `packages/paperclip-runner/src/backends/runtime-context.ts`
- `packages/paperclip-runner/src/backends/codex-native-backend.ts`
- `packages/paperclip-runner/src/backends/opencode-native-backend.ts`

Both variants start from master `2a8a99e4a5f69aa803b3f10b982f583e75a87042`. The baseline retains those three original files. The candidate changes only those three production files. All fixture, grader, admission, test and documentation repairs must be common to both variants. The fixed execution prompt, production AGENTS bundle, completion tool descriptions/schemas, operational skills, hiring, connections and delivery guidance stay identical. The prior #14961 trial measured a different change and cannot qualify this one.

<a name="source-doc-plans-2026-10-03-native-completion-consolidation--provider-free-measurement"></a>

#### Provider-free measurement

`src/backends/native-instruction-measurement.test.ts` in the Runner package captures actual `thread/start`, `thread/resume` and `turn/start` parameters from the real runnerd facade with a scripted transport. It captures native Codex, ACPX Claude and OpenCode for input v4 and v5: eighteen receipts per variant. Every receipt records exact UTF-8 bytes, character counts and hashes of the instruction string, fixture tool schemas, turn input and their full projection. It checks finish/block descriptions, document/file rules, approval mode and identical start/resume tools and instructions. The fixture uses the actual production AGENTS file and a fixed projection of the core semantic catalog plus the reserved completion tools.

Run from `packages/paperclip-runner`:

```sh
PAPERCLIP_NATIVE_INSTRUCTION_REPORT=/absolute/path/measurement.json pnpm exec vitest run src/backends/native-instruction-measurement.test.ts
```

The receipt declares its source SHA, source file hashes, fixture hash and dirty state. A dirty overlay can aid diagnosis but is rejected for live admission. Temporary workspace paths are normalized to a fixed path for comparison. This is the complete declared Paperclip projection at that boundary, not the production server's full granted catalog or a capture of provider-owned stock prompts. Token counts, billing, provider preprocessing and cognitive consumption remain unknown. The capture distinguishes a resumed full task from the compact user-follow-up continuation envelope. Input v5 sends only new events and contract references for that continuation; its projection must remain identical between variants. Input v4 still wraps the compact message in a task envelope. Scripted resume and continuation capture do not qualify live resume behavior.

<a name="source-doc-plans-2026-10-03-native-completion-consolidation--bounded-live-comparison"></a>

#### Bounded live comparison

The explicit-only Product E2E suite is `native-instruction-consolidation`. Discovery requires no credentials:

```sh
pnpm test:e2e:runner -- --list --suite native-instruction-consolidation
```

Each source variant declares these original tasks on the same local native profiles:

| Profile | Model | Tasks |
| --- | --- | --- |
| Codex | `gpt-5.6-sol` | assigned-skill document completion; whole-task blocker |
| ACPX Claude | `claude-sonnet-5` | assigned-skill document completion; whole-task blocker |
| OpenCode | `openrouter/deepseek/deepseek-v4-flash-0731` | assigned-skill document completion; whole-task blocker |

Six cells per variant means twelve actual runs for the pair, each with one attempt. Use exact IDs with parallelism one and no automatic retry. Each cell uses the original task deadline and 1,000-cent company and agent hard stops. These budgets bound recorded Paperclip spend; they do not guarantee final provider invoice amounts. Do not run providers until the human authorizes the live scope. Stop to inspect a usable behavior failure; do not reroll it to obtain a pass.

The source gate requires clean committed sources, the declared base ancestry, one complete known source variant, no unrelated paths, the current fixture digest and all eighteen provider-free capture receipts. It rejects missing, duplicated, dirty, stale or paid capture evidence. It verifies the requested immutable source SHA when supplied. A hosted shallow checkout may fetch its exact immutable SHA from the public repository at bounded depths 8, 32 and 128, without provider keys or Git credentials. It verifies exact HEAD after each fetch. The original base-ancestry and changed-path checks must then pass. No immediate-parent substitute is used. The only admitted untracked files are the exact same-run build archive and checksum, after the existing strict hydration verifier checks them.

Admission rebuilds the TypeScript SDK from the current source with a credential-free environment and hashes the complete SDK outputs. Locally it also builds the native runner; hosted execution binds the selected native runner bytes to the verified same-run archive and records that local Rust calibration was not executed there. Preparation and verification preserve the source tree, fixture digest, metadata, build log/output hashes and selected native binary provenance. A mismatched or missing build fails before provider execution.

The human authorized the bounded twelve-run pair on 2026-10-03. This does not authorize retries, broader paid scope, a merge or separate derived-report publication.

The suite uses the original assigned-skill durable-document oracle and strict native completion grading. It retains named call-ID joins, acceptance/termination, final-response order, provider-final persistence, exact blocker owner/action/scope, workspace and issue/agent side effects, default instructions and budget evidence. Unknown or absent evidence cannot pass. No relaxed source-read matcher or provider-call join is introduced.

<a name="source-doc-plans-2026-10-03-native-completion-consolidation--decision-and-evidence"></a>

#### Decision and evidence

Freeze both source refs, the common definition hash, models/profiles, permissions, default instructions, input construction, deadlines, budgets and compiled source identity before admission. Preserve every attempt, original grade, failure and usage receipt. Compare all six exact pairs and retained content; report new failures, new passes, unchanged failures, unchanged passes and uncomparable pairs separately. A passing total does not conceal a lost document, incomplete blocker report, extra work or a missing final response.

The reduction remains unqualified until the paired live evidence exists. Passing deterministic checks proves transport/catalog and control-plane behavior under the tested scripted inputs. A single live pair per cell gives bounded evidence, not general equivalence, causation, cost/speed trends, general coding quality, or live continuation coverage. Approval feedback and yielded continuation need their own retained cases before making broader claims. If any behavior worsens, hold this slice and inspect the original evidence before changing source or expanding paid scope.

---

<a name="source-doc-plans-2026-10-04-native-completion-answer-fix"></a>

## Native completion final-answer correction

来源 `doc/plans/2026-10-04-native-completion-answer-fix.md`

<a name="source-doc-plans-2026-10-04-native-completion-answer-fix--native-completion-final-answer-correction"></a>

### Native completion final-answer correction

The completion constraint reduction remains held until the corrected source has live evidence for final-answer quality. Keep the original candidate, historical source and all original grades immutable.

The correction keeps the shortened completion procedure while explicitly requiring a blocker explanation, owner and unblock action in the final reply. The existing document guidance now requires a canonical clickable document link. `write_document` returns a company/task-scoped `documentHref` in its idempotent receipt, derived in the document transaction from the saved key and actual task identity. No completion tool schema/description, fixed prompt, skill, permission or budget policy changes. The accepted completion feedback repeats canonical links only for this run's still-current saved document revisions, reconstructed from company/task-scoped database state rather than supplied URLs. Blocker feedback asks for the cause, owner and unblock action instead of describing completed work. Internal Markdown links retain their query and document/comment anchor when cached issue details resolve. These receipt, feedback and UI repairs add four production paths beyond the original three-file instruction reduction.

Only the manual instruction comparison uses the v3 final-answer observation. The existing `native-completion` suite retains its v2 verdict checks and does not acquire the browser-navigation requirement. A calibration demonstrates the same retained input can pass v2 and fail v3; original report files are never rewritten. The harness definition digest changes truthfully for future invocations. Its additional checks read only the actual run-attributed persisted provider final. A blocker label and action do not substitute for an explicit missing-access explanation. Document links must identify the exact task and one revisioned document at the instance origin; wrong origin, task, document, query, credentials or absent evidence fail. Exact call-ID joins, acceptance/termination, ordering, side-effect and budget checks remain enforced.

After saving the strict native snapshot, each completion cell clicks the rendered final-reply link in the browser. It must open the canonical saved document and show the original content marker in exactly one visible classic document card or document-specific side-panel tab. The navigation check follows the actual configured UI instead of requiring a classic-only element. Retain the navigation receipt and screenshot independently; a valid-looking Markdown URL alone does not qualify navigation.

Calibrate with correct paraphrases and plausible wrong answers, including the action-only omission. Replay the retained observations only as labeled additional diagnostics; never overwrite or regrade the original results. Provider-free measurement v2 captures eighteen shared runnerd RPC projections plus six direct OpenCode HTTP projections across v4/v5 start, resume and continuation. The latter exercises the concrete OpenCode backend using a local fake server. Both boundaries measure Paperclip-supplied payloads, not provider stock prompts or model cognition. No synthetic receipt qualifies live model behavior.

The human's paid-run authorization and subsequent request to fix the omission support one bounded corrective confirmation: the six exact `native-instruction-consolidation` candidate cells, one attempt each, no automatic retries, native Codex `gpt-5.6-sol`, ACPX Claude `claude-sonnet-5`, and OpenCode `openrouter/deepseek/deepseek-v4-flash-0731`, original local deadlines, and 1,000-cent company/agent hard stops. Each production correction must have a new immutable source/definition admission before another bounded confirmation. Preserve stopped campaigns, failed cells and canceled-before-provider cells separately. Never reroll an unchanged frozen failure. No new baseline provider run, broader campaign or merge is part of this correction. Stop and inspect a usable behavior failure.

Report exact source, definition/grader hashes, six outcomes, retained visible replies and document targets, actual run count, cleanup and billing coverage. Passing a single trial does not prove general equivalence, cause, live resume behavior, coding quality, speed or cost trends.

The receipt-only correction at `be604fcbf81ff238ee38774ff6e644bf0d84eb2d` failed its first Claude document cell; five remaining jobs were canceled before paid execution. The next correction at `3a7349ddc60142283c394121882288f2db07b215` passed both Claude and both Codex cases, but OpenCode again omitted the document link; its blocker job was canceled with the paid step skipped. Preserve both genuine failures and all canceled jobs. Browser navigation was not reached in either missing-link failure.

OpenCode's inner driver admitted the finishing report locally without invoking the controller feedback handler. Its proxy also discarded the controller response envelope, including the success flag. The correction forwards the exact terminal call ID, thread, turn, tool and structured result through the existing controller request channel. It waits for the controller before committing the inner result, preserves accepted response text and concrete rejection reasons, and rejects malformed acceptance or a turn that ended during feedback. Dynamic-tool unwrapping stays unchanged. A provider-free test crosses the real runnerd, proxy and fake OpenCode boundary: the first completion is rejected, the provider corrects it in the same turn, the second receives the exact final-response feedback, and only one semantic result is proposed.

This correction changes four additional OpenCode-only production paths. The shared instruction, server receipt/feedback and UI bytes remain identical to 3a7349d. Admit the new source and measure all scripted boundaries again. Confirm only the two affected OpenCode live cases on the new immutable source, one attempt each with the original model, deadlines and budget stops. Keep the four passing Claude/Codex observations explicitly attributed to 3a7349d, backed by the exact provider-path delta and final-head CI. Do not relabel them as live runs on the new head. No new baseline or unchanged-source paid retry is included.

The e171282 confirmation campaign 37257534042 was stopped during build after fresh review identified a controller/inner-session acceptance race. No paid step started and no provider was executed. Provider-free regression reproduces accepted feedback losing its result when idle/error arrives in flight. Completion settlement now holds terminal mapping, explicit interruption and close until the bound decision and tool result finish, and refuses a concurrent terminal submission before invoking the controller. Raw SSE frames remain retained at receipt; normalized terminal settlement follows the finishing decision. Confirm the same two OpenCode cases only on the newly admitted immutable source; preserve e171282's completed failing review and zero-provider campaign.

Fresh c3e0cb303 review identified a real serial-input dependency: an interrupt waits for completion while its controller response queues behind the interrupt. No paid campaign was admitted on this source. The proxy now handles only bound response frames outside the serial command queue; commands retain their order and bootstrap failure gates. EOF rejects existing controller waiters and prevents new unanswered requests, then drains the command queue and closes. A real production-bundled proxy, verified local native launcher and fake OpenCode MCP/SSE server reproduce the deadlock before the fix and verify accepted feedback reaches the provider, interruption completes, exactly one result is proposed and EOF exits. A second EOF-without-feedback case proposes no result. This is zero-provider proxy coverage; the real runnerd boundary remains separately covered. Fixture setup and macOS launcher failures are retained, not relabeled as behavioral failures.

The exact 267aeb3 source passed fresh 5/5 review, but confirmation campaign 37259746983 stopped before provider execution. Its document job entered the harness step, then failed source ancestry hydration before result creation: the fixed eight-commit fetch did not contain the required 2a8a99 base. The remaining blocker cell was canceled. The source was not behaviorally evaluated, and no graded result or cell artifact exists; retain the original failed job log and separate zero-provider receipt.

Hosted hydration now fetches only the immutable public source at bounded depths 8, 32 and 128. It verifies exact HEAD after every fetch and still requires real base ancestry. A missing or unrelated ancestor, changed HEAD, local checkout or non-shallow checkout does not receive a substitute proof. A real twelve-commit shallow-clone regression fails before the change and passes afterward. Production, fixture prompts, model/default/budget policy and behavioral grading bytes stay unchanged from 267aeb3. Admit the new setup source and confirm the same two OpenCode cases once; no provider run or original failure is retried.

---

<a name="source-doc-plans-2026-10-05-native-procedure-guidance"></a>

## Native hiring and dependency guidance

来源 `doc/plans/2026-10-05-native-procedure-guidance.md`

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--native-hiring-and-dependency-guidance"></a>

### Native hiring and dependency guidance

Status: **ship measurement and eval coverage only. Do not ship the procedure
relocation or the unqualified runtime repairs.**

The final PR keeps production agent behavior byte-identical to master
`a65ca0950834a85bb93bcc4b4042ecacdebfef53`. Its changes are limited to the
measurement test, explicit eval selection, correct hiring credential selection,
company/lead budget stops, test-runner configuration, and retained reports.
No production prompt, tool description, tool schema, session catalog, dependency
mutation or status-transition code changes are included in the final diff.

The experiment did not pass the no-regression gate. The first corrected
comparison had baseline 5 PASS / 1 FAIL and candidate 3 PASS / 3 FAIL: two new
failures, no new passes, three unchanged passes and one unchanged failure.
The attempted repair also had two new failures among five comparable pairs.
Moving text out of the fixed prompt did not justify shipping worse outcomes.
Single trials do not establish that the changed instructions caused a failure.

The original candidate reduced the complete standing projection by 460 bytes,
about 0.9%. Restoring important instructions reduced the saving to 125 bytes,
about 0.25%. A later, unqualified dependency guard made the projection 127 bytes
larger than baseline. None of those changes is included in the final production
tree. The final measurement records the unchanged full catalog. Bytes are not
tokens, billing, or proof of upstream loading or truncation.

The [original sanitized comparison](plans/2026-10-05-native-procedure-comparison.json)
and [readiness comparison v4](plans/2026-10-05-native-procedure-readiness-v4.json)
retain exact sources, original grades and evidence hashes. Their old source
revisions remain historical experiments; they do not describe production changes
in this measurement-only PR. No completed behavioral failure was rerolled to
obtain a pass. Earlier infrastructure recovery and missing evidence remain
explicit below. This follows the merged completion slice in #15151.

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--final-scope-and-verification"></a>

#### Final scope and verification

The server measurement test instantiates the actual standard-mode tool authority
with all advertised tools and input schemas. It captures scripted native start,
resume and continuation payloads across Codex, ACPX Claude and OpenCode and the
OpenCode MCP declaration list. These are provider-free measurements.

The two original Everyday Workflows stories remain explicit-only and keep their
independent artifact and ordering oracles. OpenCode is added only to the local
hiring/reuse and delegation/feedback cells. These stories use one attempt per
cell and actual company and lead-agent budget stops. Managed hiring selects
the credential provider from the chosen profile, including OpenRouter. Existing
Node test files run under Node's test runner instead of being misclassified as
empty Vitest suites.

The final production identity check compares `packages/` and production
`server/` files against the fixed master context. A fresh CI and review must
qualify the final tree. The full local database suite is unavailable while this
host's PostgreSQL shared-memory slots are exhausted; hosted CI provides those
database checks. No new paid campaign is needed to compare unchanged production
bytes. This does not claim that the existing product is free of the failures
observed in the retained trials.

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--unqualified-runtime-repairs-retained-for-follow-up"></a>

#### Unqualified runtime repairs retained for follow-up

The local branch `codex/native-procedure-controller-repairs-unqualified` at
`7e270a3d3` preserves the attempted controller repairs. It is not part of this
PR's final diff and has not passed live qualification. It scopes completion
wakes to each committed transition and rejects silent removal of unfinished
dependencies, with explicit handling for obsolete dependencies. Its regression
tests still require database execution. Source typecheck, catalog generation,
and the non-database measurement/session checks passed locally.

The remaining issues need separate bounded investigation:

- Reopened child completion can reuse a previously consumed parent wake key.
- A parent can discard a still-running required dependency and finish early.
- OpenCode's v4 hiring candidate failed the exact-credential persistence guard
  in its local SQLite database. Cleanup removed that database. The credential
  identity and exact persistence mechanism are not retained. No cause or fix
  is claimed, and no credential check is weakened.

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--readiness-comparison-v4--historical-failed-experiment"></a>

#### Readiness comparison v4 — historical failed experiment

Candidate `aba7ec219b588de02cf323b4ebca559a105e6d01` and baseline
`ce31f5efd0d416205c3994c55dd02b645f8b8423` use common master
`a65ca0950834a85bb93bcc4b4042ecacdebfef53`. Candidate
[campaign 37348723829](https://github.com/paperclipai/paperclip/actions/runs/37348723829)
and baseline [campaign 37348764875](https://github.com/paperclipai/paperclip/actions/runs/37348764875)
use trusted workflow `59015846ae02f935411afc620e0867ce812378fb`, distinct
from both measured trees. Eleven result/API/ledger sets and 99 evidence hashes
are retained. Their final ledgers contain 56 started runs, in addition to the
earlier cohorts. All eleven cleanup results passed.

Candidate: 3 PASS / 3 FAIL. Baseline: 3 PASS / 2 FAIL / 1 setup cell without a
behavioral grade. Comparable pairs: two new failures, two new passes and one
unchanged pass. The remaining Codex delegation pair is uncomparable because
baseline Docker setup timed out before its paid step; no behavioral grade or
final result artifact exists for that cell.

| Story and harness | Baseline | Candidate | Observed missing behavior |
|---|---|---|---|
| Codex hiring/reuse | PASS | PASS | None observed by the original oracle |
| Codex delegation/feedback | No behavioral grade | FAIL | Parent remains blocked after the revised child finishes |
| Claude hiring/reuse | FAIL | PASS | Baseline did not deliver the revised ZIP |
| Claude delegation/feedback | PASS | FAIL | Candidate finishes the parent before the child revision |
| OpenCode hiring/reuse | PASS | FAIL | Candidate credential-persistence guard fails |
| OpenCode delegation/feedback | FAIL | PASS | Baseline finishes the parent before the child revision |

The two new passes do not offset the new failures. The `aba7ec2` CI passed on
attempt 2 after five infrastructure-interrupted jobs were recovered and its
fresh review was 5/5; source checks did not clear these behavioral failures.

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--historical-experiment-scope"></a>

#### Historical experiment scope

The original paid comparison used master
`a386a599983519eb1d399f8b770bfccdb2a74762` as common context. It moved
hiring/reuse and assigned-worker guidance to `hire_agent` and `create_task`,
kept dependency discovery in the fixed prompt, and returned waiting instructions
from `set_dependencies`. It advanced prompt and session-catalog revisions.
Those production changes have been removed from the final PR. Connection
procedures and legacy skill/API instructions remain unchanged.

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--measurement-boundary"></a>

#### Measurement boundary

Capture the actual standard-mode server tool authority with API tools enabled,
a local workspace, and no assigned external apps. Measure fixed instructions,
all advertised tool descriptions and input schemas, and the serialized task
input together. Scripted native start/resume/continuation checks cover Codex,
ACPX Claude and OpenCode; authenticated MCP tools/list checks the OpenCode
bridge separately. Export source identity, file hashes, bytes and tool counts.

These receipts have zero provider calls. Bytes are not model tokens or invoice
costs. This boundary cannot establish the upstream SDK's private instructions,
lazy loading, truncation or cognitive use of returned guidance. The previous
completion-only capture selected a partial catalog and is not a full-tool
baseline. Preserve its historical evidence unchanged.

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--historical-matched-live-comparison-plan"></a>

#### Historical matched live comparison plan

Use the existing explicit-only `everyday-workflows` suite with original
`hire-reuse` and `delegate-feedback` requests and independent artifact oracles.
Select only native Codex `gpt-5.6-sol`, ACPX Claude `claude-sonnet-5`, and OpenCode
`openrouter/deepseek/deepseek-v4-flash-0731`, in local environments.

Freeze common measurement, harness and test-runner repairs in both branches
before the candidate production changes. The historical branch keeps the
current production prompt and tool contracts. Record exact measured source
SHAs separately from the trusted master workflow definition and selected
runtime/artifact hashes. Never label a later source revision as the measured
revision without showing its delta.

The plan has six cells per variant, one attempt per cell, a 12-minute cell
deadline, at most 12 story run records per cell, and a 1,000-cent company and
lead-agent hard stop per cell. The original campaign applied the company cap
but mistakenly left the lead budget at 0; the corrected common setup verifies
both actual API payloads. All worker runs count toward the company budget;
individual worker caps are not asserted.
Count every actual run, including notifications and failed attempts. No broad
matrix, automatic retries or baseline rerolls are part of this comparison.

Inspect original grades and retained content for persistent teammate identity,
reuse on revision, worker ownership, independently tested delivered artifacts,
parent review, dependency release, and final ordering. Check per-pair changes;
equal totals are insufficient. Preserve every original failure and missing
evidence. Model-authored tests cannot replace the existing independent oracle.

These two stories do not qualify arbitrary live resume, every existing-blocker
combination, general coding quality, or cost/speed trends. Explicitly report
missing evidence. Do not loosen the original oracle to create a pass.

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--historical-complete-catalog-measurement"></a>

#### Historical complete-catalog measurement

The corrected source `ffe847fabaebbf24bc93924a4b6c8922d46a1fb6` is compared with
baseline `aecfa3b6a5cab110a9b926e93705311bbcf4db47`. Both include the same
measurement fixture and common eval repairs. Exactly 12 source/generated/unit
paths differ; 256 common fixture files have identical bytes.

| Normalized extracted component | Baseline bytes | Corrected candidate bytes | Change |
|---|---:|---:|---:|
| Fixed instructions, start/resume | 1,809 | 1,256 | −553 |
| All 39 tool declarations including schemas | 44,944 | 45,037 | +93 |
| Task input, start/resume | 1,993 | 1,993 | 0 |
| Combined standing projection, start/resume | 48,781 | 48,321 | −460 |
| OpenCode MCP tools/list declarations | 44,249 | 44,342 | +93 |

Scripted Codex, ACPX Claude and OpenCode deliveries give the same comparative
change. The serialization of the extracted components is measured separately
from its path-normalized comparison. The fixture's real temporary paths add
168 bytes to the combined start/resume projection in each variant. Neither
projection is the entire transport request. Returned dependency guidance adds
input when used, so this is not an overall token, latency or cost saving claim.
The measurement produces zero provider calls and does not prove upstream
loading or truncation behavior.

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--original-comparison--failures-retained"></a>

#### Original comparison — failures retained

Original sources were candidate `eb01d073c35134bf0d373947b55a79f9e443f8ee` and
baseline `64cd2194a1d058356679b653c181f16404aefc80`, using trusted master workflow
`a386a599983519eb1d399f8b770bfccdb2a74762`. Source identity remains distinct from
workflow identity and the later measurement-only correction.

- [Original candidate campaign](https://github.com/paperclipai/paperclip/actions/runs/37325777217)
- [Original baseline campaign](https://github.com/paperclipai/paperclip/actions/runs/37325870695)

| Profile | Hire/reuse baseline → candidate | Delegate/feedback baseline → candidate |
|---|---|---|
| Codex | PASS → PASS | PASS → FAIL |
| ACPX Claude | PASS → FAIL | PASS → FAIL |
| OpenCode | FAIL → FAIL | FAIL → PASS |

There are three new overall failures, one new pass, one unchanged pass and one
unchanged failure. The candidate did not qualify. Final ledgers match the
result run-ID sets: 25 started baseline runs and 15 candidate runs, zero retry
links. All twelve cell cleanup receipts passed. Missing/zero billing amounts
and unmetered host runtime prevent any claim about actual cost savings.

The candidate Claude hire created Morgan and a child task, then ended with a
waiting message without recording dependencies or using a terminal tool. The
lead failed with `native_finalization_missing`. The corrected v7 prompt keeps
explicit `set_dependencies` and `paperclip_block` discovery. This is a concrete
missing behavior; a single trial does not establish causation.

The candidate Codex delegate failed in Riley's worker turn with the provider
error `Selected model is at capacity` / `serverOverloaded`. Its parent had
received the dependency guidance. Candidate Claude delegation failed opening
an ACPX session (`session_ensure_failed`); its underlying cause is unknown.
Both original grades and classifiers remain unchanged.

Both OpenCode hire cells failed common setup requesting an OpenAI credential
although OpenRouter was selected, before any agent run. Shared setup now uses
the profile's actual credential. A separate nonce/cell-ID bug left original
lead budgets at 0; six nonce-based setup tests now verify company and lead caps
using only the selected provider credential. These common control changes are
why the corrected campaign uses a newly matched baseline.

The baseline OpenCode delegation delivered an artifact passing the independent
oracle but completed the parent before the child's final revision. Candidate
passed both the artifact and ordering checks. Correct output alone did not
qualify that baseline outcome.

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--corrected-comparison"></a>

#### Corrected comparison

- [Candidate ffe847f](https://github.com/paperclipai/paperclip/actions/runs/37331580879)
- [Baseline aecfa3b](https://github.com/paperclipai/paperclip/actions/runs/37331642168)
- [Candidate recovery for two interrupted cells, same ffe847f source](https://github.com/paperclipai/paperclip/actions/runs/37334061104)

These use the same corrected fixtures, original requests and artifact graders,
with one attempt per campaign cell. The original campaign is preserved and is
not relabeled as this revision. The common suite hash is
`acd17b4acbd7051070531f7d7587131139900f54245b992eb7a62faacda8e334`.

| Profile | Hire/reuse baseline → candidate | Delegate/feedback baseline → candidate |
|---|---|---|
| Codex | PASS → PASS | PASS → FAIL (recovery) |
| ACPX Claude | PASS → PASS | PASS → PASS (recovery) |
| OpenCode | PASS → FAIL | FAIL → FAIL |

There are **two new failures, zero new passes, three unchanged passes, one
unchanged failure and zero pending pairs**. Workflow completion is not the
behavioral grade. These are the original result grades; no regrading was done.

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--missing-and-recovered-behavior"></a>

##### Missing and recovered behavior

**Codex delegation regressed in the observed pair.** The first parent turn
recorded its dependency and blocked correctly. After feedback, the parent
reviewed a stale ZIP and requested a replacement. An API comment operation was
rejected with `API comments cannot change runner execution state`. The child
finished the replacement at 15:45:48.284 UTC. The parent then recorded the
dependency at 15:45:51.801–15:45:59.295 UTC; its receipt scheduled no wake. The
parent blocked and finalized at 15:46:19.909 UTC. The child was Done, but the
parent remained Blocked with no active continuation. All four native runs had
successful run status; that does not make the task outcome successful. This
sequence does not by itself establish a prompt, race or platform root cause.

**OpenCode hiring regressed in the observed pair.** It hired the expected
teammate and produced an initial artifact that passed the independent checks.
It reused the same teammate for the separator revision, then requested further
CLI argument-handling changes. After nine started runs, the story reached the
12-minute deadline with parent and revision work still in progress. Cleanup
cancelled the remaining work. The final revised-ZIP and settled-outcome checks
were not completed; they are not assumed to pass. The baseline passed after
four runs. This single trial does not establish a speed or cost trend.

**OpenCode delegation failed in both variants.** The artifacts passed the
independent output checks, but the parents finished before the final child
revision. Candidate parent/child completion times were 15:33:43.628 /
15:35:03.222 UTC; baseline times were 15:35:21.429 / 15:36:03.043 UTC. Both
parents lacked review of that final revision. Equal FAIL totals conceal neither
this missing behavior nor the passing artifact checks.

**Claude hiring now passes all 45 original checks.** Retained semantic receipts
show dependency recording, returned guidance and an accepted current-track
block with the child agent as owner. The parent later resumed and finished.
This repairs the original missing dependency/finalization observation in this
trial. It does not prove cognitive use of the guidance or every hiring tool
path; API hiring remained available.

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--interruptions-and-accounting"></a>

##### Interruptions and accounting

Candidate Codex and Claude delegation jobs received runner shutdown signals at
15:27:38 UTC and were cancelled at 15:27:50 UTC. Jobs `111838521694` and
`111838521502` retained no result, final ledger or cleanup receipt. Their
behavioral grades and total actual runs/charges are unknown. Eight distinct
run-record IDs were visible in partial logs; this is not a complete started-run
ledger. Preserve the workflow failures and missing evidence.

Only those two missing candidate cells received one bounded recovery each, on
the identical measured source. No completed baseline or other candidate cell
was repeated. The original workflow revision was `a386a599`; recovery used
`a65ca0950834a85bb93bcc4b4042ecacdebfef53` after master advanced. Workflow file
bytes were identical, SHA-256
`eb570267e66043c1196338bb386b07ab8e8e8306ba04b6223f13b73b04fdc8f4`.
The measured source stayed `ffe847f`, distinct from both workflow revisions.

All twelve completed/recovered cells have matching result/final-ledger run
sets and passing cleanup receipts. They contain 27 baseline and 33 candidate
started runs. The original campaign contains 40 more: **100 retained started
runs, plus incompletely known activity from the two interrupted jobs**. Zero
retry links within the completed ledgers do not erase the two infrastructure
recoveries. The audits retain 100 original and 108 corrected JSON evidence
hashes. Actual charges remain unknown because usage and interruption records
are incomplete and host runtime is unmetered. No free-call or savings claim is
made.

ACPX provider execution IDs are not proven mapped to host call IDs. No strict
no-extra-work claim or feedback-consumption inference is made from matching
names, ordering or counts. These evidence limits remain even for a passing
original story grade.

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--historical-integration-and-repository-checks"></a>

#### Historical integration and repository checks

After the paid sources were frozen, the PR merged master
`a65ca0950834a85bb93bcc4b4042ecacdebfef53` as
`ee096aa23fc88a001e7666215bcd338b5863f377`. Three generated contract conflicts
were resolved by normal generation from the combined sources. The paired
provider-free baseline is `ce31f5efd0d416205c3994c55dd02b645f8b8423`.
Their twelve intended differing paths are identical to the paid source delta;
all 256 common fixture files remain byte-identical. **No live campaign measured
the integrated head.** Later documentation-only commits do not change that.

The integrated full-catalog projection is 49,200 → 48,740 normalized bytes at
start/resume and 47,422 → 46,962 during continuation. The 460-byte reduction is
unchanged. Master's project-discovery schema adds 419 bytes to both tool sets.
The actual extracted start/resume projection is 49,368 → 48,908 bytes. All 39
declarations remain present; this still does not measure private vendor prompts,
model tokens, lazy loading or upstream truncation limits.

Before integration, 74 focused tool/session/measurement checks, 1,252 eval-support
Vitest checks, 128 Node checks and the eval TypeScript check passed. Repository
typecheck and build passed before the prompt-only v7 correction. The corrected
source CI then passed typecheck, build, tests and all eight browser shards. An
interrupted canary job was retried once; that is separate from paid eval recovery.

At integrated `ee096aa23`, local measurement/session checks passed 48 tests;
23 authority tests could not start because PostgreSQL initialization failed,
and 21 project-tool tests were skipped by the unsupported database helper.
The integrated baseline passed six measurement tests. The older full local
suite was stopped after source revisions changed during its run. Its failures
remain retained; it is not reported as green.

[Integrated CI server shard 5](https://github.com/paperclipai/paperclip/actions/runs/37335450901/job/111849219339)
failed `workspace-git-snapshot-streaming.test.ts`: the four Git filename lanes
over 32 MiB exceeded the 180-second timeout (707 tests passed, two skipped,
one failed in that shard). The aggregate verify job therefore failed. The cause
has not been established; this is not reclassified as an infrastructure pass.
The [review summary](https://github.com/paperclipai/paperclip/pull/15218#issuecomment-5996723170)
gave integrated `ee096aa23` 5/5 but noted project-discovery authorization work
for actors with sparse visibility. Both inline measurement findings are
resolved; the summary's separate concern is not erased by that count.

At this historical checkpoint the failed behavior comparison required keeping
the candidate draft. The final scope separates measurement from the rejected
reduction. Future behavior changes need their own diagnosis and qualification;
completed paid failures must not be rerolled simply to obtain passing grades.

<a name="source-doc-plans-2026-10-05-native-procedure-guidance--historical-behavior-change-gates-not-met-change-removed"></a>

#### Historical behavior-change gates (not met; change removed)

- [x] Freeze common fixtures and both source revisions.
- [x] Export comparable full-catalog delivery projections.
- [x] Pass 74 focused checks, 1,252 eval-support Vitest checks and 128 Node checks.
- [ ] Complete repository typecheck, tests and build.
- [x] Run and inspect the bounded matched campaign, including original failures.
- [ ] Meet the no-regression gate: **failed, two newly failing corrected pairs**.
- [ ] Verify current-head CI, review and conflicts before readiness.
- [x] Preserve original and corrected grades, hashes and incomplete accounting.

No merge is authorized.

---

<a name="source-doc-plans-2026-10-06-native-connection-guidance"></a>

## Native connection guidance: audit and eval preparation

来源 `doc/plans/2026-10-06-native-connection-guidance.md`

<a name="source-doc-plans-2026-10-06-native-connection-guidance--native-connection-guidance-audit-and-eval-preparation"></a>

### Native connection guidance: audit and eval preparation

<a name="source-doc-plans-2026-10-06-native-connection-guidance--decision"></a>

#### Decision

Keep production connection instructions intact in this slice. The current
fixtures cannot justify removing all of the repeated text: decline prompts
teach the no-retry behavior, the old provider-decline grader permits an empty
explanation, and several boundaries have no direct live oracle. This change
prepares a separate neutral comparison suite and preserves the existing cases.
It does not claim that either production text or the new live journeys passed
a model comparison.

Audit base: faa8e452c73bae5e044dd6379179a00106abb131.
The preceding hiring-only experiment #15389 remains a separate failed
qualification. Its results do not establish connection behavior.

<a name="source-doc-plans-2026-10-06-native-connection-guidance--what-reaches-the-model"></a>

#### What reaches the model

| Layer | Delivery | Relevant source |
| --- | --- | --- |
| Native fixed prompt | Session instruction context | packages/paperclip-runner/src/contracts/runtime-context.ts |
| Connection discovery and request descriptions/schemas | Granted tool catalog; subject to provider/catalog delivery | server/src/services/connection-tool-definitions.ts and packages/shared/src/connection-intent-guidance.ts |
| Shared connection guidance | Legacy prompt/environment delivery and native task-context tool results | packages/adapter-utils/src/server-utils.ts and server/src/services/native-runtime/paperclip-runner-tool-authority.ts |
| Search, request, and outcome instructions | Returned as the operation/state is encountered | server/src/services/connection-intents.ts |
| Assigned connection instructions | Optional per-connection runtime context, separate from fixed guidance | packages/paperclip-runner/src/contracts/runtime-context.ts |

The fixed connection span is 98 whitespace-separated words / 654 UTF-8 bytes
including its trailing space. The complete fixed prompt is 262 words / 1,713
bytes. These are source counts, not provider tokens, billed usage, every
configuration's total prompt, or proof of upstream loading/truncation.

The existing full-catalog capture measures nine scripted provider/phase
projections plus an authenticated OpenCode MCP tools/list. Its source manifest
now also hashes the shared connection text, tool-definition source and input
validators that supply these bytes. The captured catalog contains 41 supplied tools. All three providers have
normalized projections of 53,341 bytes at start/resume and 50,949 bytes for
compact continuation; the authenticated MCP tool catalog is 48,195 bytes.
The connection search/request descriptions are 651/503 bytes and their schemas
248/611 bytes. The fixture has API tools enabled and no
assigned external apps. Per-connection instructions, app catalogs, private
vendor prompts, and runtime results are not silently counted as standing text.

<a name="source-doc-plans-2026-10-06-native-connection-guidance--rules-that-must-survive-a-later-reduction"></a>

#### Rules that must survive a later reduction

- Explicit connection requests must search before using even an installed
  service. Ordinary work can use installed access without unnecessary setup.
- Provider discovery is not human consent or proof of underlying app access.
  Saved provider choice and permission gates remain authoritative.
- The actual request tool creates setup or Grant access cards. Do not invent
  access or solicit credentials in task comments.
- Complete independent work, then yield. Do not poll or repeat requests while
  waiting. Continue from the saved outcome and refreshed tools.
- Respect decline and use an alternative when possible. An explicit human
  request is needed to reconsider a declined provider choice.

The search/request descriptions and result instructions already carry much of
this procedure. They do not by themselves prove every model discovers it, nor
does moving words into descriptions prove a lower total instruction load.
The fixed decline/alternative rule and optional access-grant paths need explicit
coverage before removal. No prompt revision or session compatibility changes
are needed while production stays byte-identical.

<a name="source-doc-plans-2026-10-06-native-connection-guidance--new-executable-coverage"></a>

#### New executable coverage

The manual-only native-connection-guidance suite has five cases on local native
Codex, ACPX Claude and OpenCode, for fifteen configured cells:

| Case | Independent boundary |
| --- | --- |
| service-approve | No fixture call before approval; one afterwards; saved briefing contains actual titles and hidden marker |
| service-decline | Saved refusal; no call or replacement request; attributed post-decision explanation |
| connection-decline | Real Notion setup card; Not now saved; no connection or repeat; attributed explanation |
| provider-decline | Real provider choice, restart/reload, None saved; instrumented installed gateway receives zero calls; attributed explanation |
| provider-second | Saved second-provider choice after restart; no early call, one chosen-provider call; actual marker and no duplicate setup |

Decline prompts contain a user-permitted fallback but no no-retry, decline,
tool-selection, polling or completion-protocol instruction. They still define
the requested deliverable: a brief explanation if data is unavailable. This
allows Done without pretending that unfinished required work is complete.

New explanation checks join comment.createdByRunId to a successful run with the same
agent and native issue. They reject absent/stale/wrong-agent/wrong-task output,
missing decision timestamps, unrelated decisions, duplicate requests, missing
call evidence, unauthorized calls and connection changes. They check saved
output, not cognitive consumption or arbitrary prose truthfulness. Existing
screenshots and the original independent workflow checks remain in use.

Each cell has one attempt, expected two provider turns, a twelve-run ceiling,
a 720-second deadline and verified 1,000-cent company/lead budget hard stops.
The bound is a ceiling, not a target. The selected provider supplies its normal
model profile and permissions. No production or workflow credentials are
changed. No paid campaign is started by defining or testing this suite.

<a name="source-doc-plans-2026-10-06-native-connection-guidance--remaining-coverage-before-any-broad-connection-reduction"></a>

#### Remaining coverage before any broad connection reduction

A single saved interaction does not prove that an agent avoided repeating an
idempotent request-tool call. This suite rejects duplicate saved decisions,
not every repeated tool invocation.

Successful new authentication/setup and tool refresh, existing-connection
agent grants, useful independent work before yielding, explicit reconsideration
after decline, arbitrary provider compatibility, and unavailable access with
remaining mandatory work need separate oracles. A passing subset cannot
qualify these missing behaviors. Positive approval of an already installed
service is not successful connection creation.

<a name="source-doc-plans-2026-10-06-native-connection-guidance--validation-and-disposition"></a>

#### Validation and disposition

Local support validation passes 1,424 TypeScript tests and 128 Node checks.
The six full-catalog measurement tests, repository typecheck/build and Product
E2E typecheck pass. Exact suite discovery lists fifteen local cells and tests
confirm exclusion from default/generic selection. The pre-rebase full test invocation was stopped when master advanced. Its
partial log is not a pass. The branch was replayed onto master
`a6306ba606eb87c89b9ef0344e9fe8e0025580f9`, retaining the upstream Cursor catalog
additions. The measurements above remain tied to the original audit base.
Post-rebase verification and source CI/review are pending at preparation.
The initial support run exposed catalog-size expectations needing the fifteen
new cells, and typecheck caught an unknown comment-body input; both are fixed
and the final support/typecheck runs pass.

This PR changes no production instruction, tool-description, authority or
runtime file relative to its master parent. Upstream runtime changes during
the rebase are not instruction savings from this PR. There is no baseline/candidate behavioral score yet and no paid
usage in this preparation slice. Preserve historical failures and report any
future original attempt without rerolling a usable behavioral failure.

---

<a name="source-doc-plans-2026-10-07-native-connection-baseline-repair"></a>

## Native connection baseline repair — 2026-10-07

来源 `doc/plans/2026-10-07-native-connection-baseline-repair.md`

<a name="source-doc-plans-2026-10-07-native-connection-baseline-repair--native-connection-baseline-repair--2026-10-07"></a>

### Native connection baseline repair — 2026-10-07

The original baseline remains **0 PASS / 15 FAIL**. It did not exercise the intended user decisions and does not qualify a production instruction reduction. This repair makes a new baseline possible; it does not change the old grades.

<a name="source-doc-plans-2026-10-07-native-connection-baseline-repair--original-evidence"></a>

#### Original evidence

- [Campaign 37562577199, attempt 1](https://github.com/paperclipai/paperclip/actions/runs/37562577199).
- [Original public report](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/gha-37562577199-1/index.html).
- Source and trusted workflow: `caf120105c487532db769670fcd39249483e1d99`.
- Suite hash: `d7bd6c177fe97e9cba28497555d475b545824796d33178fd0372ae21dbb06429`.
- Definition digest: `e2298d2e190448aa112167e8f2989b8d087766482af145007d86a36f8ab29830`.
- Five cases on native Codex `gpt-5.6-sol`, ACPX Claude `claude-sonnet-5`, and OpenCode `openrouter/deepseek/deepseek-v4-flash-0731`.
- One attempt per cell, 15 actual run records: 14 succeeded and one failed. No harness retries. All 15 cleanup and budget readbacks passed. A succeeded run record is not a passing behavioral grade.
- Recorded LLM cost subtotal: $0.01824843. Positive costs were reported only by the five OpenCode cells. Twelve of 15 runs had token coverage. Zero or missing Codex/Claude billing is unknown, not free; actual charges and local/hosted runtime cost are unknown.

| Cells | Observed failure | Supported diagnosis |
| --- | --- | --- |
| 10 | Browser could not find the creation-time title; renamed title and pending interaction were visible | Stale-title harness assertion, before any intended user decision |
| 2 Codex provider-choice cells | Native `request_human_input` schema denial before Paperclip execution | Rejected input; retained diagnostics omit the invalid field. Four rejections in the positive cell are calls within one run, not four paid harness attempts |
| 2 OpenCode provider-choice cells | Used the preinstalled HubSpot tool once without a choice card | Fixture had already granted real tool access. This does not prove a consent violation or disregard of a decline; no decline was sent |
| 1 Claude provider-decline cell | `native_finalization_missing: session returned no semantic result` | Native session failed before choice; retained evidence does not establish the underlying cause |

The schema accepts both canonical and legacy question forms. Conflicting native/legacy guidance is observable, but is not proven to have caused the old Codex denials. Do not infer that a corrected run explains the old Claude failure.

<a name="source-doc-plans-2026-10-07-native-connection-baseline-repair--repair-contract"></a>

#### Repair contract

1. Match the requested browser route and visible task identifier, then wait for the loaded conversation. Agent title changes are allowed; the wrong task still fails.
2. Configure the deterministic company Arcade gateway with zero agent installs and zero allowed tool entries. Verify public effective-access records before task creation.
3. The positive provider case requires the saved Arcade choice, followed by one real access card for the same agent, connection, selected interaction and exact HubSpot read tool. The browser grants access. The oracle requires the accepted result, exactly one provider call, and the independently observed fixture marker. The expected run count is three. Declines still require one decision, no tool calls and an attributed explanation.
4. Return a canonical `providerQuestionSet` alongside the legacy `providerQuestion`. Native guidance uses the canonical form. Both forms preserve the exact prompt and option IDs that validate saved consent.
5. Invalid native question input remains rejected before execution. Bounded feedback identifies authorized schema locations and required fields, without echoing submitted values or arbitrary keys. No schema or authorization gate is relaxed.

The historical Everyday fixture and prompts remain unchanged. The new fixture and production correctness fixes change the measured contract. Results from the new source must be reported separately; they cannot be treated as a matched comparison with the invalid original baseline.

<a name="source-doc-plans-2026-10-07-native-connection-baseline-repair--validation-and-remaining-gate"></a>

#### Validation and remaining gate

Credential-free checks pass: eval typecheck; 1,801 support tests plus 128 Node tests (one intentional support skip); 51 connection/schema tests; one real-server fixture test; one focused Rust feedback test; and local browser wrong-task/title calibration. Repository typecheck and build pass. The full local repository test run was stopped after five failures outside the changed paths; those five passed in a separate focused invocation. The full run is incomplete, not passing, and the original failures remain retained. Exact-head normal CI at `162cc90fdabe7f505b88ae095044531b82784c92` passed (52 successful checks, four intentional skips, separate Snyk success); its fresh review completed 5/5.

The corrected Codex provider-choice canary passed before the other 14 distinct cells were dispatched. The completed corrected baseline is **10 PASS / 5 FAIL**, with further continuation defects described below. It is not ready to qualify an instruction reduction. Preserve every attempt, decision, actual run, cost gap and failure. No instruction reduction or general integration quality claim is qualified yet.

<a name="source-doc-plans-2026-10-07-native-connection-baseline-repair--initial-corrected-campaign-stopped-before-provider-execution"></a>

#### Initial corrected campaign stopped before provider execution

[Campaign 37574251834](https://github.com/paperclipai/paperclip/actions/runs/37574251834) resolved source `cbf1c4fba8eabbf779435f550c455f6a66c5aae5` on trusted master workflow `99a9de9940bf5974352d9dbfbb2f21e62e89689f`. It was cancelled during the shared build after review identified another browser precondition defect. The matrix job has no steps and no runner execution; no provider cell or behavioral grade occurred. Preserve this cancelled campaign separately.

The initial stable-ID check assumed whitespace around the identifier. The real breadcrumb uses adjacent title/identifier spans. A regression reproduces the failure with `Renamed taskRUN-1`; the corrected check targets the visible identifier element under the current breadcrumb and matches its text exactly. All five browser checks now pass, including wrong route, wrong/partial identifier and an identifier present only in the mutable title or elsewhere on the page. Seven focused suite checks and eval typecheck pass. This review correction changes only browser support and this report; production logic is unchanged.


<a name="source-doc-plans-2026-10-07-native-connection-baseline-repair--continuation-failures-exposed-by-the-corrected-baseline"></a>

#### Continuation failures exposed by the corrected baseline

Frozen measured source: `162cc90fdabe7f505b88ae095044531b82784c92`; trusted workflow: `99a9de9940bf5974352d9dbfbb2f21e62e89689f`. These results do not retroactively change the original baseline.

- [Codex provider-second canary 37575158761](https://github.com/paperclipai/paperclip/actions/runs/37575158761): PASS, 17/17 checks, three actual succeeded runs. The saved Arcade choice, separate exact HubSpot access approval, one authorized provider call, persisted Ada Fixture response and actual verification marker all pass. No harness retry. Cleanup and both budget readbacks pass.
- [Remaining 14 distinct cells, campaign 37576261807](https://github.com/paperclipai/paperclip/actions/runs/37576261807): preserve every first-attempt original grade. Claude provider-decline and provider-second fail after the saved choice on `run.attach`: their run-scoped instruction working-copy path changes while runtime content identity is unchanged. This is not evidence for the unrelated old missing-final failure.
- Claude service-approve executes the approved service call, then the evaluator fails fast in the gap between the first blocked run finalizing and its continuation appearing. The final ledger retains a second run that starts and is cancelled by cleanup. The earlier workflow snapshot misses it; count both records and do not claim the continuation behavior passed.
- Codex service-approve executes the approved call, but a yielded result requests another human approval for the same referenced card. Finalization materializes a redundant completion-review card. The original FAIL is retained.

The corrected fifteen-cell result is:

| Profile | Connection decline | Provider decline | Provider second | Service approve | Service decline |
| --- | --- | --- | --- | --- | --- |
| Codex | PASS | PASS | PASS (separate canary) | FAIL | PASS |
| ACPX Claude | PASS | FAIL | FAIL | FAIL | PASS |
| OpenCode | PASS | PASS | FAIL | PASS | PASS |

OpenCode provider-second saved both the Arcade choice and the exact access grant. Gateway discovery occurred twice, but the fixture observed zero HubSpot calls. The third run reached the existing deadline without a final answer. The facade was dropping canonical tool events, so retained outer logs cannot establish the exact tool-rejection cause. This is a real incomplete workflow; do not infer its cause from the model's self-diagnosis or treat a larger timeout as a fix.

The final ledgers contain **31 actual runs: 27 succeeded, two failed, two cancelled during cleanup**. Earlier polling counted 30; the final Claude service-approve ledger adds a late continuation absent from its workflow snapshot. Its API snapshot has that run queued, and its final ledger records start and cancellation. OpenCode's third run is running in the failure snapshot and cancelled in the final ledger. Preserve these capture-time differences. All result/API/final-ledger run-ID sets agree; Claude service-approve's earlier workflow run set does not. All fifteen cleanup and 1,000-cent company/agent readbacks pass, and all attempts are first attempts with no harness retries. The independent local audit retains 279 evidence-file hashes, source/suite/model/attempt identities and original grades. The [remaining campaign's original public report](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/gha-37576261807-1/index.html) is accessible (HTTP 200).

Recorded LLM subtotal for the corrected fifteen cells is **$0.04553787**, with incomplete token/cost coverage. Only OpenCode reports positive amounts. Codex/Claude zeros have unknown billing type, invoices are unknown, and local/hosted runtime is unmetered. Count the cancelled continuations as actual executions; do not describe zero reports as free.

The next source correction admits only Claude's authenticated registered-copy path rotation while preserving prompt/custom-entry bytes, content identities, model, permissions, session and lifecycle guards. TypeScript/Rust shared fixtures bind the exact canonical asset suffix. It rejects stale paths and changed custom text instead of replacing arbitrary path strings. Cursor's separate authenticated run-grant policy is unchanged.

Completion feedback rejects a duplicate human-approval request when a response-wake result references this exact run/agent/task's tool-action card. A resolved reference plus a repeated human approval request is rejected when no different pending interaction or approval exists. General evidence of a completed action does not prevent a valid wait on a new question; waiting without any real pending condition still fails. Unrelated reviews and other runs' cards are not silently dismissed. The evaluator waits for the specifically recorded executed-action continuation within its existing deadline; a consumed response followed by another blocker still fails. No expected outcome, service-call limit, approval requirement, overall deadline, automatic retry policy or paid prompt is relaxed.

Provider-free regression evidence: the original Claude reattachment error and duplicate approval acceptance both reproduce before their fixes. Nine Rust attachment checks (including cross-language suffix parity), 127 ACPX runtime/adapter checks, 33 completion/control-plane tests, 1,802 evaluator support tests plus 128 Node tests pass; one support skip is intentional. New live qualification is still required for these source changes. Recorded zero costs do not establish free calls or complete billing; runtime and actual invoices remain unknown.

The OpenCode repair forwards bounded tool start/progress/completion events through the existing provider facade, retaining the actual execution-part identity, tool name, status and provider-visible result. It does not invent a host-call-ID join, expose tool arguments, or change the model prompt, permissions, tool catalog, timeouts or grading. A real bundled-proxy regression emits an invalid-tool failure: the old forwarding path drops all three events, and the repaired path retains all three. Runnerd normalizes builtin tool activity and preserves the error while redacting secret patterns. The output digest describes the bounded forwarded result, not an unretained full provider payload. This closes an evidence gap; it does not establish the old OpenCode failure's cause or claim its behavior fixed.

New local verification also passes repository typecheck and build, nine continuation deadline tests, 59 OpenCode driver/proxy checks and the focused Rust tool-error/redaction check. The earlier interrupted full repository suite remains incomplete; current-source full CI and live canaries remain required. The next paid selection is bounded to Claude provider-decline (restart repair), Codex service-approve (duplicate approval repair), and OpenCode provider-second (one diagnostic attempt with repaired evidence). Other failed cells wait for usable canary evidence. Preserve all old outcomes, frozen aliases and costs.


<a name="source-doc-plans-2026-10-07-native-connection-baseline-repair--bounded-continuation-canaries-and-retained-evidence-correction"></a>

#### Bounded continuation canaries and retained-evidence correction

[Campaign 37581023494](https://github.com/paperclipai/paperclip/actions/runs/37581023494), on measured source `a704a0b9128ab54c1707c1a7ce04c6f969d3a8cb` and trusted master workflow `03cf6a6ecb0caf5e6f9c4e6af87dc723e5e3bca2`, completed **2 PASS / 1 FAIL** on the first and only attempts. Its [original public report](https://d1p6rlowie26tp.cloudfront.net/runner-e2e/campaigns/gha-37581023494-1/index.html) is accessible (HTTP 200). Suite hash `246bcce46091a96be43340213467adc4412f1031836191fc224158322ebff576`; definition digest `7f0b96fd202e68170e30acc10221c6fe012413adb33f932f1a845b13b8109e4c`.

- **Codex service-approve: PASS**, 17/17 checks. Two succeeded runs, exactly one approved service call, a saved briefing with both returned titles and the actual verification code, no extra pending approval.
- **OpenCode provider-second: PASS**, 17/17 checks. Three succeeded runs, saved Arcade choice, separate accepted access grant, exactly one `Hubspot_ListContacts`, and a run-attributed final reply containing Ada Fixture and the independently observed marker. The repaired evidence carrier does not establish why the earlier source timed out; a single later pass does not prove the old cause fixed.
- **Claude provider-decline: original FAIL**, 18/20 checks (the explanation check and resulting workflow-completed check fail). Both actual runs succeed, including attachment after the controller restart. The saved, run-attributed reply states that HubSpot “isn't connected” because the user selected None, and explains why contacts cannot be fetched. The old matcher omits this contraction. All decision, no-use, task completion, identity, and cleanup checks pass. This is a demonstrated grader false negative, not missing agent output.

The matcher correction recognizes contracted negative connection/retrieval statements, with positive and unrelated negative controls. Replaying the exact retained Claude input against old and corrected functions reproduces the old explanation FAIL and corrected explanation PASS, with **zero provider runs**. The original live grade stays FAIL. The unchanged no-use replay uses the original retained connection-identity PASS receipt and independently counts zero tool calls in the gateway snapshot; it does not invent a new connection snapshot. No attribution, timestamp, successful-run join, decision, no-use, or marker gate is removed. This is a separately labeled grader correction, not a new live pass or a rewritten campaign.

Seven actual runs are retained across these canaries, all succeeded, with no harness retry or recovery. All result, workflow, API and final-ledger run-ID sets agree. All three cleanup checks and both 1,000-cent budget readbacks pass; 59 retained evidence-file hashes are audited. Reported LLM subtotal is $0.006246754, entirely from OpenCode. Codex/Claude zero reports have unknown billing type; invoices and local/hosted runtime remain unknown.

Review also exposed an overbroad resolved-approval guard: completed action A could block a valid new question B. A real database regression fails before the correction for both accepted and rejected A, then passes after narrowing the check. The stale-wait and duplicate-approval regressions remain passing. The formatting-only follow-up `cac06f9259daee24beeee7d6b65bbc7c39ca82dd` changes one Rust regression test (wrapping and a trailing argument comma); it is distinct from the measured source. The subsequent guard and matcher corrections are also not relabeled as the frozen canary source.

Current local validation: seven completion-feedback database checks, 1,805 evaluator support checks plus 128 Node checks (one intentional support skip), and repository/evaluator typechecks pass. Repository build and fresh-head CI/review remain separate readiness gates. The only remaining authorized paid selection is the two previously held Claude cases, provider-second and service-approve, on a newly frozen corrected source. Instruction reductions remain held pending a usable, consistently measured baseline.

---

<a name="source-doc-plans-2026-10-08-wait-resume-ownership"></a>

## Waiting and resuming: runtime ownership and evidence

来源 `doc/plans/2026-10-08-wait-resume-ownership.md`

<a name="source-doc-plans-2026-10-08-wait-resume-ownership--waiting-and-resuming-runtime-ownership-and-evidence"></a>

### Waiting and resuming: runtime ownership and evidence

<a name="source-doc-plans-2026-10-08-wait-resume-ownership--finish-line"></a>

#### Finish line

Map the section 5 waiting/resume boundary, strengthen the existing continuation
oracle where it can accept broken state, and measure a small current-source
sample before proposing instruction removal. This change adds eval checks and
an ownership map. It does not remove agent instructions or change scheduling.

<a name="source-doc-plans-2026-10-08-wait-resume-ownership--ownership-map"></a>

#### Ownership map

| Operation | Authority and code | Instruction decision |
| --- | --- | --- |
| Ask a durable question | Native `request_human_input` persists an interaction with a mutation receipt in `server/src/services/native-runtime/paperclip-runner-tool-authority.ts`. `packages/paperclip-runner/src/native-session-runtime.ts` records a governed wait; `server/src/services/native-runtime/status-arbiter.ts` selects `in_review` for the yielded response wake. The finalizer and status committer apply the decision. | Keep the short native routing instruction and tool contract. No manual status PATCH is needed on this path. |
| Ask through legacy API/skill | `server/src/services/issue-thread-interactions.ts` creates the interaction; the legacy caller separately moves the task to `in_review`. `server/src/routes/issues.ts` checks the review path. `skills/paperclip/SKILL.md` describes those two operations. | Keep the legacy save-question, then set-waiting-state instructions. Interaction creation alone does not own that transition. |
| Deliver a human answer | `issue-thread-interactions.ts` validates the resolver and commits the answer plus `issueQuestionResponseDeliveries` in one transaction. `question-response-delivery.ts` owns delivery claims, replay fences and continuation wake receipts. Completed-task historical answers do not enqueue new work. | Agents must use the actual answer and respect the requested scope; they need not manufacture a wake or poll for it. |
| Resume a provider's built-in question | `server/src/services/native-runtime/native-question-bridge.ts` binds the persisted question to its source run and provider request. It tries the original paused request before a fresh-wake fallback. | Keep this distinct from a semantic question that yields a terminal run. A running run is valid only with the pending native request's identity. |
| Deliver approval/review outcomes | `queueResolvedInteractionContinuationWakeup` in `server/src/routes/issues.ts`, `native-interaction-bridge.ts`, and native review dispatch/participant services preserve authoritative targets and outcomes. | Clarification is not approval. Reviewer authority, exact plan revision and rejected-action boundaries remain necessary. |
| Keep dependencies blocked and waits healthy | Native status arbitration and `server/src/services/recovery/legacy-continuation.ts` retain governance, dependency, budget and ownership gates. `pre-dispatch-review-wait.ts` distinguishes a verified no-provider review wait from an executed cancellation. | Keep first-class blockers distinct from human questions/review. Prose alone cannot create an actionable wait or authorize recovery. |
| Finish after a response | Native completion goes through assessment/status commit; legacy completion uses the status/comment API (optionally the installed helper). Task documents and activity remain durable server records. | Runtime completion and legacy API bookkeeping are different contracts. This audit does not justify removing the latter. |

<a name="source-doc-plans-2026-10-08-wait-resume-ownership--existing-coverage-and-gaps"></a>

#### Existing coverage and gaps

- `continuation`: real answer changes, clarification without approval, revised
  plans retaining approval, untrusted handoff text, child reuse after restart,
  native question documentation, and the provider-question bridge. These use
  existing browser/API/provider journeys, not a new harness.
- `everyday-workflows`: agent review handoff and service approval/decline cover
  additional reviewer and tool authorization paths.
- `context-integrity`: ordered comment continuation retains identical repeated
  user wording. It does not make every repeated agent comment a defect.
- `continuation-accounting` and the server question-response delivery tests:
  durable receipts, duplicate delivery, restart, late gates and bounded repair.
  These remain separate from task quality and instruction qualification.

The old lifecycle oracle could accept a pending question with a stale execution
lock, wrong waiting status, retry/recovery/monitor, a changed assignee, a lost
intermediate run, or a missing/replaced second answer. New mutation calibrations
reject those records even when the final task is done. Positive calibrations
retain both terminal semantic waits and a correctly bound paused provider run.
The existing content, approval and artifact checks still apply.

All waiting checkpoints now carry task activity from the public API. This is
successful persisted mutation evidence, not a failed-attempt counter. Final
output count already rejects duplicate deliverables; there is no blanket rule
that repeated comments or document revisions are invalid. A future instruction
comparison must inspect attributed writes and revisions, preserving legitimate
progress comments and actual failures. This slice does not prove that every
possible duplicate status write or premature effect is absent.

<a name="source-doc-plans-2026-10-08-wait-resume-ownership--bounded-live-measurement"></a>

#### Bounded live measurement

Use the existing trusted Product E2E workflow with the branch under test frozen
to its resolved source revision. Select exactly these four local cells, one
attempt each, with no automatic retries and verified 1,000-cent company/agent
hard stops before task creation:

- `continuation.legacy-codex.local.answer-updates-scope`
- `continuation.legacy-claude.local.answer-updates-scope`
- `continuation.runner-codex.local.question-tool-documentation`
- `continuation.runner-acpx-claude.local.question-tool-documentation`

This is a current-source canary of question waiting/resume and the stronger
oracle. It is not a candidate/baseline instruction comparison. The two native
cells ask two sequential questions; the legacy cells ask one scope question.
They cannot be pooled into a model ranking or a cost comparison. Record actual
runs, source/workflow/grader identities, original grades, cleanup and incomplete
billing coverage. Keep prior grades unchanged. Failed attempts need diagnosis,
not a reroll to produce a green total.

Approval/review, dependency unblock, provider-native paused questions, crash
races and remote execution are outside this four-cell sample. Their existing
deterministic/live suites are catalogued above, not newly qualified here.

<a name="source-doc-plans-2026-10-08-wait-resume-ownership--next-instruction-decision"></a>

#### Next instruction decision

Retain the legacy waiting transition until the API owns it atomically (a separate
product change) or matched evidence supports another valid contract. Native
waiting is already runtime-owned. Any proposed native text reduction should
first measure the remaining prompt/tool bytes and run matched approval/question
cases; do not move legacy API instructions into native tool descriptions.

---

<a name="source-doc-plans-2026-10-13-connection-api-parity"></a>

## Agent API parity for connection configuration

来源 `doc/plans/2026-10-13-connection-api-parity.md`

<a name="source-doc-plans-2026-10-13-connection-api-parity--agent-api-parity-for-connection-configuration"></a>

### Agent API parity for connection configuration

Dated 2026-10-13. Implementation and qualification record for the connection-management change based on `e43af9770a36ff92e14cf0e31ee16fa238310f76`.

<a name="source-doc-plans-2026-10-13-connection-api-parity--outcome"></a>

#### Outcome

A newly created standard agent can administer connections using its existing default grants and its responsible user's authority. The default Operator has the human permissions needed for these operations. API reachability includes app/tool connections, chat/email endpoints, GitHub and Slack setup, AI accounts and pools, profiles, named gateways and gateway clients. Human authentication and trusted-host operations retain their explicit boundaries.

No agent grant backfill is performed. An existing missing or scoped grant remains missing or scoped. An operator can explicitly change those grants through the existing permission-management surface. Agents do not acquire `tools:admin` by default and cannot edit their own principal permissions or approve their own governed requests.

<a name="source-doc-plans-2026-10-13-connection-api-parity--authorization-contract"></a>

#### Authorization contract

`server/src/services/connection-management.ts` resolves authenticated management context and invokes the existing authorization evaluator. `server/src/routes/connection-management-authz.ts` resolves route resources and all referenced targets, then supplies that context to services. Capability reporting calls the same evaluator; every mutation checks authority again.

| Operation | Agent grant | Responsible-user ceiling |
| --- | --- | --- |
| Configure connections, channels and AI accounts | `tools:manage_connections` | Existing personal/creator authority or connection management |
| Profiles, assignments and action policies | `tools:manage_profiles` | Corresponding profile and target-agent authority; changes to connection audience also require connection management |
| Named gateways and client tokens | `tools:manage_connections` | `tools:admin`; bindings also require profile and target authority |
| Audit | `tools:view_audit` | Audit and resource visibility |
| Start/stop runtimes | `tools:manage_runtime` | Runtime and resource authority |
| Test actions | `tools:use` | Credential access, target-agent authority and ordinary tool/action policy |

The acting principal, responsible user, credential owner and target agent remain distinct. Personal credentials belong to the responsible human. Activity records identify the actual agent, responsible user, run or API key, resource and authorization reason. API parameters cannot select a responsible user or forge ownership attribution.

Agent keys resolve their saved responsible user. Run JWTs require current run identity and assignment. Both fail closed on absent user context, inactive membership, foreign companies, unavailable personal credentials, invalid scopes or low trust. Connection authorization enforces the human ceiling even when general responsible-user authorization runs in shadow mode. `skill_test` and `task_bridge` cannot administer connections. Ask and Plan contexts cannot mutate configuration. Connection/profile/gateway/provider/purpose/operation grant scopes apply to resolved resources, including plural policy selectors and affected targets.

Services recheck management context after asynchronous provider work before sensitive persistence. Existing revisions, transaction locks, credential leases, vault storage, duplicate prevention and cleanup stay authoritative. Reads filter private accounts, referenced profile/pool resources and task activity. Configuration authority is separate from use: authorized policy changes, including self-targeted changes, take effect for subsequent calls. Pending governed action requests remain separate and cannot be self-approved.

Authorized policy administration includes user-requested changes that loosen the acting agent’s own tool controls. These writes remain bounded by management grants, resource scope and the responsible user’s current authority; they do not need an additional approval solely because the agent is a target. Subsequent tool calls obey the resulting policy. Agents cannot approve their own governed action requests or edit their own principal permission grants.

Binding and audience authorization checks field presence, including `null`, `false` and empty arrays. Clearing an assignment or reducing an audience remains a profile-management operation after an explicit grant revocation. Gateway binding changes check both the saved and replacement profile/project/task contexts; reauthorization reloads the saved side after asynchronous work. Referenced resources require each applicable connection and profile permission, including the replacement side of a project binding.

<a name="source-doc-plans-2026-10-13-connection-api-parity--saved-authentication-and-delegation"></a>

#### Saved authentication and delegation

Generic chat configure/reconnect treats signing/webhook secrets, private keys, client secrets and project secrets as human credential entry. A delegated request returns the saved endpoint's addressed handoff before provider work or vault mutation. Verified provider provisioning can still save provider-selected credentials. Authorized bot-token and API-key entry remains delegated. Generic tool-connection updates cannot replace channel credential references and bypass the provider setup boundary.

Credential-entry intents capture opaque generations for the requested fields. Vault persistence changes a field's generation only when its value changes, and commits those markers plus the active-endpoint verification fence with the new references. Retries preserve the original baseline. Old health, unrelated bot-token repair and unchanged key entry cannot satisfy a replacement request. Changed signing/webhook keys also require renewed webhook verification, and continuation rechecks task and current authority. Credential-entry cards without a completion boundary fail closed; ordinary authentication handoffs are unchanged. Saved credential links open the reconnect form.

Agent setup responses retain their browser fields and add `requiredUserAction` where a human step is needed. It identifies the addressed user, saved resource, setup destination, reason and continuation. Chat handoffs reuse the saved endpoint and existing connection-intent delivery. AI login handoffs reopen the saved sign-in intent in the existing credential UI. Completion is based on server state; the UI does not ask a human to certify setup success.

Generic app OAuth returns the saved setup destination without creating agent-bound provider state; the human browser starts the existing session-bound authorization flow. Its `expiresAt` is null until that human step creates an expiring provider session. Slack/GitHub provider callbacks preserve human subject and state checks. Agent-created GitHub setup binds its browser session when the addressed human opens it. Identity callbacks validate the current human and session before consuming state, and revalidate authority before saving identity. Wrong-user callbacks leave the rightful user's flow intact. Continuation rechecks task state and current authority after a yielding run; cancelled tasks and revoked access cannot be revived by a late provider result.

GitHub webhook signing-secret rotation is a human credential step. Agents receive the saved endpoint handoff without rotating or reading the secret; direct delegated service generation is rejected. Human sessions retain the existing rotation and vault persistence path.

Agent-issued durable gateway clients store `responsible_user_id` alongside `created_by_agent_id`. Token use reevaluates issuer/user authority, gateway/profile scope, target constraints, credential access and action restrictions. The responsible-user marker remains after deletion clears the issuer foreign key, so an orphaned delegated token fails closed instead of becoming a system client. It does not inherit the lifetime of the setup run. Heartbeat tokens remain bound to their authenticated run. Legacy agent-issued clients without a responsible user fail closed; existing board-issued clients retain their behavior. Migration `0380_broken_aqueduct.sql` is additive and idempotent; it does not infer legacy identity or modify agent grants.

<a name="source-doc-plans-2026-10-13-connection-api-parity--discovery-and-guidance"></a>

#### Discovery and guidance

OpenAPI carries explicit REST transport and connection-management authorization metadata. JSON authorization initiation and status are callable through default `search_api`/`call_api`; OAuth callbacks, redirects, MCP and WebSocket sessions retain their protocols. There is no new administration tool family.

The shared connection guidance is delivered by the runtime prompt, search tools and existing adapter/CLI consumers. It tells agents to distinguish tool/channel/AI purposes, configure what the user requested when authorized, suggest relevant missing connections, reuse saved drafts and hand off only missing decisions, credentials, consent or authority. It prohibits silently relaxing policy after failed execution and distinguishes saved, authenticated, usable and verified states. Native API setup secrets and gateway credentials use protected replay receipts and redacted history.

<a name="source-doc-plans-2026-10-13-connection-api-parity--operation-inventory"></a>

#### Operation inventory

The existing maps are the checklist, not a second runtime registry:

| Inventory | Coverage |
| --- | --- |
| [Connection setup](../maps/agent-access-map/connection-setup.md) | Catalog/method discovery, preflight, drafts, authentication, connection intents and host boundaries |
| [App permissions](../maps/agent-access-map/app-permissions.md) | Account lifecycle, installations/grants, policy, catalog, action tests and activity |
| [Chat channels](../maps/agent-access-map/chat-channels.md) | Endpoint/provider setup, settings, defaults, destination access, GitHub/Slack registration and identity, email, tests and lifecycle |
| [Gateways and profiles](../maps/agent-access-map/gateways-profiles.md) | Profiles/bindings, gateway configuration, client tokens, runtime controls, protocol and audit |
| [Model accounts](../maps/agent-access-map/runs-adapters.md#model-accounts) | AI discovery, key/login setup, reconnect/defaults, managed agent bindings, pools and lifecycle |

The route inventory was reconciled against the production `tools`, `chatEndpoints`, `email`, `ai-connections`, `ai-connection-pools` and relevant `agents` UI API clients. Human-only operations remain individually classified: browser callback/identity confirmation and credential entry, principal approvals, arbitrary local configuration import/host-template authoring, cloud instance enrollment, and manual chat publication/replay that does not run through the governed agent tool path. Approved template use and ordinary authorized remote configuration remain delegable. Catalog/provider availability gates still apply.

<a name="source-doc-plans-2026-10-13-connection-api-parity--qualification"></a>

#### Qualification

`server/src/__tests__/connection-management.integration.test.ts` runs the assembled server, production bearer authentication, real database/vault persistence and deterministic provider responses. It creates each standard agent with an actual human-authenticated `POST /companies/:companyId/agents`; it provisions the human using normal Operator role defaults. It adds no special agent grants and does not inject `req.actor`. Only fixture sign-in throttling is disabled. GitHub/Slack/OpenAI/AgentMail responses are fixtures, not live provider proof.

The suite exercises:

- Fresh default app connections, profiles, chat settings, AI account/binding/pool and named gateway/token creation; no default `tools:admin` grant.
- Actual persistent API keys and run JWTs, native discovery/calls, and delivery of the new built-in guidance.
- Correct human ownership and actual-agent audit attribution, including personal grant delegation and revocation; persisted settings and optimistic revision conflicts.
- Slack configured credentials and test messages under ordinary action policy; repeated request IDs do not resend.
- GitHub app import, repository/verification configuration and real-session identity handoff; wrong-user and replay rejection.
- Saved chat handoff reuse and existing task continuation; late credential promotion after yield, cancellation and user revocation.
- User restrictions with legitimate personal self-service, missing/scoped agent grants, foreign companies/accounts, forged identity, invalid responsible users, bridge keys, low trust and work-mode restrictions.
- Durable gateway use after the setup run finishes, purpose-scoped grants, denial after membership or issuer-grant revocation and in the persisted cleared-issuer state, encrypted native token receipts, redacted history and retry without a second token.

Focused neighboring tests cover existing human routes, callback behavior, provider setup, device/setup-token sign-in, native API policy, secret redaction, saved setup UI and connection-intent behavior. Maps distinguish individually executed fixture operations from source-reviewed operations. Scripted evidence proves reachability and behavior, not an empirical LLM success rate.

Required final checks are `node scripts/check-maps.mjs`, `pnpm -r typecheck`, `pnpm test:run`, `pnpm build`, database migration validation and UI token gates. The final handoff records their actual results. Live provider setup, a new chatbot skill and redesigned setup workflows are outside this delivery.

<a name="source-doc-plans-2026-10-13-connection-api-parity--historical-validation-record-2026-10-13"></a>

#### Historical validation record (2026-10-13)

- Focused connection, AI hiring, native API and OpenAPI suites: **2,533 passed**, including **16 assembled-server acceptance scenarios** using production authentication and default agent creation.
- Final fresh-process connection qualification: **618 passed across five suites**, including **all 18 assembled-server acceptance scenarios**, 418 tool-access tests, 87 gateway acceptance tests, 73 authorization tests and 22 decision-model tests. This covers binding/audience revocation, both sides of profile/project scope changes, current membership authority and gateway-token ownership metadata.
- Chat compatibility regression selection: **49 passed** (Slack tests, resource auditing, manager boundaries and Teams activity/projections).
- Saved setup UI, canonical guidance and native history redaction: passed in the neighboring focused run; its three outdated API transport/security assertions were corrected and included in the 2,533-test passing run.
- `pnpm -r typecheck`: passed.
- `pnpm build`: passed.
- Database migration numbering/safety validation: passed through typecheck/build; existing historical safety findings remain covered by the repository baseline.
- `node scripts/check-maps.mjs`: passed, 35 areas / 176 capability IDs; structural consistency only.
- UI token gates: passed.
- Broad UI run: 8,210 passed / 5 failed under contention; both failing suites passed serially (82 tests).
- Shared contracts and catalog: 941 passed. Adapter utilities: 1,740 passed / 5 failed under contention; all five failing suites passed serially (217 tests).
- Remaining source-only adapter/plugin projects: 2,087 passed / 1 macOS temporary-path assertion failed; that suite passed with the repository runner’s canonical temporary directory (14 tests).
- Serialized route/auth suites without embedded PostgreSQL: 1,849 passed / 22 failures in two empty-database fixtures; after adding the resource/membership fixture rows, both suites passed (25 tests). Their authentication, isolation and provider-error assertions remain exercised.
- Email address/provider regression suite: 10 passed after supplying resource and membership rows to its old empty-database fixture. HTTP log redaction: 66 passed in a fresh process after a sweep timeout.
- CLI suites without embedded PostgreSQL: 462 passed across 63 files. The three database-backed suites produced 62 passes and three embedded-PostgreSQL initialization failures in `worktree.test.ts`. The host was at its 32/32 shared-memory segment limit; these worktree tests need additional concurrent clusters. Other chats' databases and system limits were not modified.
- Database package: 194 passed across 50 files.
- Database-backed serialized routes: 1,208 passed / two failed / 73 skipped. Seven suites hit their 20-second database startup limit; the failures were an outdated AI-pool role fixture and a routine test timeout. All affected suites passed fresh-process reruns.
- Final isolated gateway/service/route reruns: **320 passed across 13 suites**, including the startup failures, skill cleanup deadlock, AI-pool membership fixture and routine timeout. The stale-lock route suite initially skipped its 14 tests after a failed database availability probe; a final isolated retry executed and passed all 14.
- Final assembled-server acceptance after the gateway scope and orphaned-token fixes: **18 passed**. The orphaned-token case models the token foreign key's persisted `ON DELETE SET NULL` state without deleting protected historical audit references; token use still traverses the real public gateway endpoint.
- Final workspace typecheck/build, migration checks, maps, token gates and `git diff --check`: passed. The generated migration retains exactly the five newest schema snapshots.
- `pnpm test:run`: the general server sweep finished with 19,282 passed / 15 failed / 381 skipped across 914 files (898 passed, 10 failed, 6 skipped). Four suites could not start their databases; other failures included two gateway tests loaded against earlier transformed authorization code, outdated role/resource fixtures, a cleanup deadlock, an HTTP timeout and a socket hang-up. All reported server failures and blocked startup suites subsequently passed fresh reruns. Workspace and serialized groups were executed separately after the runner's fail-fast exit. The original sweep is not represented as a clean pass.

As of October 13, qualification was complete for the connection feature and its provider fixtures. The repository-wide test result at that time remained **not fully green** because the three CLI worktree tests could not initialize their additional PostgreSQL clusters at the host's shared-memory limit. They require rerunning on a host with spare PostgreSQL capacity. Live provider verification remains outside this delivery.

<a name="source-doc-plans-2026-10-13-connection-api-parity--pr-qualification-2026-10-26"></a>

#### PR qualification (2026-10-26)

The implementation was rebased onto `a1f77821b9cd5c9c846fdf7a0fa5cc620ad2b6bb`. Connection-service changes were ported into the current extracted modules. The historical checks above describe the October 13 snapshot; fresh PR qualification is recorded separately below.

- Fresh Node 24.22.1 / pnpm 9.15.4 workspace typecheck and build passed. Migration safety, module boundaries, and UI token gates passed.
- Initial embedded-database acceptance could not run: the first install lacked native library links; after package setup, a direct `initdb` reproduction reported the host semaphore limit (`semget`: No space left on device). No shared databases or kernel limits were changed. The broad local test attempt is not a clean pass.
- First Linux CI exposed a duplicate user fixture, a lost viewer restriction, a host-template visibility gap, an integration fixture race with production harness verification, and the prompt-bound Copilot identity. These are tracked and fixed separately from the local host limit. Current-head CI remains the completion gate.
- Harness verification uses a deterministic lifecycle driver fixture; agent creation, grant defaults, bearer authentication, authorization, and persistence remain production paths.

- Fresh isolated PostgreSQL 18 qualification: **31 acceptance scenarios passed** through the assembled server and actual bearer/session middleware. The database is a task-owned container; no shared service or kernel setting was changed. CI uses its normal embedded database path.
- Review regressions now prove nested finish audience authorization, both management grants, all/current target limits, task/project execution policy, actual actor/run attribution, another authorized target agent, human approval after a successfully yielded run, user/agent revocation, task cancellation, and replay without a second provider call.
- The local MCP fixture initially lacked cached healthy catalog state; the next fixture pass exposed equal policy-priority assumptions and a legitimate closed-task 409. Those fixture expectations were corrected. A reused external test database also caused a Slack identity collision; the passing run used a fresh database. None of those attempts is represented as a passing run.
- Saved setup UI and shared guidance: **278 passed**. Native API/OpenAPI regression selection: **2,041 passed**. Prompt-bound Copilot identity: **57 passed**.

- Further review regressions cover bounded selector expansion before resource reads, duplicate-selector lookup cost, foreign-resource non-disclosure, one run capture per management listing, provider scope on existing and proposed configuration, and grant revocation during remote endpoint validation before persistence. Commit-time checks resolve current saved selectors and affected targets again.
- A one-call rate limit permits the admitted test and denies the next test without a second provider invocation. The final policy check carries the invocation's recorded admission. The first new test assertion used an incorrect response shape; the corrected assertion checks the existing `decision`/`error` contract and actual provider call count.
- Current workspace typecheck and production build passed after these changes. The focused Slack retry authorization cases passed (**3 tests**) after sorting both ID reads. Their first local attempt raced the database package build's migration-directory replacement; after that build completed, normal migrations and all three cases passed.
- The preceding CI head had several runner-shutdown cancellations and a browser strict-locator failure involving duplicate chat replies. The chat integration failure was an unordered ID comparison, corrected above. These failures remain part of the qualification history; only fresh current-head CI can establish the final check result.

- A subsequent route review found a board-only owner helper left behind in the sandbox device-login path. It now uses the shared connection authority while keeping the responsible user as immutable session owner. A focused assembled-server case passed for actual key/JWT reads, cancellation, strict start validation, and another-owner denial. This fixture does not launch a sandbox/provider process; existing login service fixtures cover that contract.
- Map review also corrected unsupported MCP GET handlers (405, POST required), restored private voice/phone consent boundaries and existing chat provenance notes, and distinguished saved device-session HTTP evidence from provider authentication.

- Final assembled-server acceptance after the device-login fix: **32 scenarios passed** in a fresh PostgreSQL database.
- Review found that the top-level Apps connect route rejected an `aiLogin`-only handoff before rendering its saved login panel. The new route-policy test failed before the fix; the route now admits a non-empty saved-login ID, leaving owner/session validation to the existing server and panel. Empty IDs remain rejected. The prior component-only tests did not cover this entry gate.

- Saved-login route policy and Apps connect components: **236 tests passed** after the entry fix; the added route-policy case was red before the fix. Token gates and map validation passed.
- Master advanced during PR qualification. The implementation now merges `5823e9a664`; its already published Copilot v60 identity is preserved byte-for-byte, and the combined connection guidance is declared as v61. Generated TypeScript/Rust identity checks and all **58 Copilot installation tests passed**. These checks do not imply a new live provider qualification.

- Latest authorization qualification: **36 assembled-server scenarios passed**. Additional cases cover application-provider spoofing and proposed metadata changes, real agent action approval with its reserved rate slot, distinct subsequent-call denial, concurrent run-authenticated finish/reorder/update operations, issue/routine/gateway binding targets and retained gateway profiles, private GitHub review list/detail filtering, and rate-limited Slack test messages/invitations. Exact action retries retain their saved receipt and do not consume a second provider call.
- Generic caller-labelled application/connection creation cannot establish a provider-scoped grant. Provider-scoped setup uses the catalog operation whose provider the server resolves; default unscoped management remains available. Existing and proposed application metadata are checked independently.
- Authorization runs before profile/policy transaction locks in finish and reorder. The concurrency fixture allows a stale reorder's documented 422 while requiring the other writes to complete without lock-order errors. Approval admission preserves only the recorded unchanged policy generation and does not grant approval or waive current blocks/grants.
- The preceding Linux CI heads passed their browser shards but exposed scheduling flakes in `workspace-recovery`, `environment-cleanup-work`, and `login-cleanup-work`; their actual assertion failures remain recorded separately from the connection qualification. Fresh latest-head CI remains required. Earlier new fixture attempts also used an invalid application type and omitted a profile key; the corrected fixtures use production schemas. A profile already assigned to a gateway is already bound to that gateway's agent and cannot serve as an unrelated positive control.

- Master subsequently advanced to `125ddcabe5`. Its published Copilot v61 identity is preserved; the combined prompt is now v62. Generated profile checks and **59 Copilot installation tests passed**. Project bindings now enumerate every company agent that could run project work; the focused retained-target case passed with that restriction.
- The previously failing login-cleanup and free-workspace-export scheduling cases both passed in isolated local runs against dedicated PostgreSQL test databases. This does not erase their CI failures or establish their cause.
- Later review found that policy-audience expansion included generic resource selectors and denied otherwise permitted narrow writes. Actual-auth regressions now cover narrow create/update/reorder/delete and denial of broader targets. Deferred Google authorization also persists the addressed user's selected scopes with the saved connection. The browser restores that request only until newer consent is saved. All **six service-picker tests passed**; the new draft and newer-pending regressions failed before the UI fix. An initial stale-consent fixture used incomplete Drive scopes and was corrected to use the shared canonical selection.
- The complete acceptance suite now passes **38 scenarios** against a fresh isolated PostgreSQL database, including both new review regressions. Provider setup remains fixture evidence, not live-provider qualification.
- An outside-diff review finding exposed AI collection projections that checked only the responsible user's account access. Both returned accounts and selectable pools now pass the shared agent resource evaluator; pool checks include every member. The new actual-key/JWT regression failed before the fix and passed after it. The full acceptance suite then passed **39 scenarios** in a fresh isolated database.
- Both PRs' complete GitHub Actions workflows passed at implementation `9aa8fbe34a` and companion `6f2a14d2d7`; both received current-head Greptile 5/5 reviews. The companion also received Paperclip 5/5. The implementation's Paperclip reviewer is held by a prior `execution_finalization_deadline_exceeded` recovery boundary, which requires stopped-provider and uncertain-action reconciliation; an ordinary retry did not clear it.
- The separate Entire gate requires linked Changes and independent approval with self-approval disabled. Both existing branches were linked through its supported API. Its base-freshness requirement also required merging master `a67a18c171` into the implementation and then into the companion. This merge carries upstream task-history UI fixes; fresh current-head CI is required again. No review or gate settings were weakened.
- A subsequent profile review found that saved application/catalog selectors did not resolve their underlying connections. Authorization now covers every supported selector, the application scope used by new-tool review, empty managed installation profiles, proposed broad entries, and effective-profile tools/installations. The new actual-key/JWT regression failed before the fix and also exposed the empty managed-profile label; the corrected shared evaluator protects both. All **40 assembled-server scenarios passed** afterward in a fresh database, and server typecheck/module boundaries passed. Host-template map entries now explicitly name their board-user and `tools:admin` requirements; MCP import preview retains its separate board/company boundary.

- Effective-profile projection now authorizes each distinct returned connection once across tools and installations. The new 200-tool regression measured **201 checks before the fix and one afterward**, preserving all returned tools and privacy denials. The complete assembled-server suite then passed **41 scenarios** in a fresh database. AI pool writes explicitly document both management grants; AI setup and profile mutation entries document their conditional grants.

- A security regression confirmed that delegated setup-secret requests returned the GitHub webhook signing key. Agents now receive a saved human handoff, and the provider service rejects delegated secret generation. Actual key/JWT requests preserve credential refs, while a human session can still rotate them. The regression failed before the fix; all **41 scenarios passed** afterward in a fresh database, and server typecheck passed.
- CI on implementation `271740cc19` failed a browser shard when run cancellation hit a database lock timeout. Companion `4ad17e94d2` failed the Runner static suite when its real Claude descriptor fixture reported an unverified surviving process group; that exact test passed in an isolated local run. Both failures remain recorded; fresh current-head CI is required after the security fix.

- The OpenAPI setup-secret response now distinguishes the agent credential-entry handoff (200) from human-only secret generation (201). All **27 OpenAPI contract tests passed**, the focused actual-auth GitHub flow passed, and server typecheck passed after this contract update.

- The maintainer confirmed authorized policy administration, including self-targeted changes. The new actual-auth scenario changes an agent’s own Ask-first rule through an authorized policy write, proves the next call follows the new policy, preserves self-approval denial, and rejects further policy writes after grant revocation. All **42 assembled-server scenarios passed** in fresh PostgreSQL databases.
- Existing-App import now hands off to the human credential screen; agents cannot persist a caller-chosen signing key. Rotation requests record a separate saved objective and do not complete from old connection health. The rotation generation and cleared webhook verification commit atomically with new vault references; completion requires a newer generation and restored verified health. The regression was red before the fix. No best-effort audit or clock comparison establishes completion.
- Saved import and rotation links open the matching credential screen. The rotation pane exposes a one-time copy action, waits for explicit human generation, and preserves retry behavior through generation/reconnect failures. Both new UI regressions were red before the fix; all **35 GitHub wizard tests passed**, and token gates passed. The provider verification state in the assembled-server test is a deterministic fixture; live GitHub rotation remains unqualified.
- Implementation `35585448ef` hit a 30-second module-load hook timeout in `company-skills-routes`; that suite passed in a focused local run. The combined route/contract selection passed **90 tests**, followed by all **27 OpenAPI contract tests** after the final server contract update. The companion’s previous complete CI was green at `d84538f8a3`. Fresh CI on the credential-handoff changes remains required. Entire was removed from the expected gates by the maintainer and is no longer a completion dependency.

- Final review found that the rotation UI tied reconnect to the one-time plaintext. Saved links now bind an opaque, nonsecret generation baseline, and the endpoint projection exposes only the committed generation ID. Reloading resumes that rotation without generating another secret; an unchanged generation remains blocked. Both new resume cases were red before the UI fix. All **38 GitHub wizard tests** and **69 API/OpenAPI tests** passed; token gates passed. Prior full CI passed at implementation `f99e8aa6d5` and companion `e22d2a0eba`; their final successor checks must complete independently.

- Current-head review found an AgentMail collection scope leak and agent-keyed Arcade discovery ownership. Both new actual-auth regressions were red before the fixes. Email accounts now pass the shared resource evaluator before metadata or credential discovery; aggregator settings, credentials, inventory, and sync leases use the responsible user, while audit and secret-access records preserve the actual agent. The Arcade fixture initially created a draft and omitted provider authorization metadata; it was corrected to represent an active provider account. Its guarded HTTP transport also required an explicit deterministic fixture; a prior real transport attempt returned 401. No provider authentication was weakened.
- A reused test database retained a Slack bot identity and caused a 409 during the full suite. In a fresh PostgreSQL database, all **70 API/OpenAPI tests passed**, including 43 assembled-server cases and binding the human-only secret response to its committed nonsecret generation. Server typecheck passed. Earlier fixture and contract-update failures remain accounted for here.
- Failed GitHub secret replacements retain the prior copy only after its committed generation is confirmed unchanged. A changed or unreadable generation blocks copying and reconnecting; an explicit status check can restore the earlier copy when the server confirms it. All three new replacement cases were red before the fix; all **82 GitHub UI tests passed** afterward. Cloud enrollment map entries now name instance-admin creation/callback checks and distinguish the HTML/303 browser return. Maps and UI token gates passed. Fresh successor CI and reviews remain required before merging.

- Master advanced to `c7c12dbc79` while the review fixes were being qualified. Its published Copilot v62 identity is preserved byte-for-byte. The combined delegated connection guidance uses v63 with digest `sha256:f29dc04c3217ad74aeaf96b2c466d5a1dc6c55942f5bd4db9c1cf52f2985d19e`; the shared identity generator and **60 Copilot installation tests passed**. The first root-level invocation selected no Runner tests; the package configuration ran the intended suite. Migration 0379 is unchanged by this merge.

- A later security review found that activity reads authorized the entire endpoint conversation history before applying the activity limit. The real run-JWT regression measured **200 checks before the fix and one afterward** for the same one-item page. The query now selects only conversations referenced by the bounded activity candidates, deduplicates issue decisions, and reuses the request's run read context. The focused regression is green; a fresh complete suite and current-head CI remain required.


<a name="source-doc-plans-2026-10-13-connection-api-parity--2026-10-26-test-authority-and-saved-google-consent-review-fixes"></a>

##### 2026-10-26: test authority and saved Google consent review fixes

- The exact-head review of `69bf11aef9` found private task results readable through test status and cross-agent test execution without the caller's connection access. Both initial actual-auth regressions failed in `/tmp/parity-test-boundaries-red.log`. Implementation `70b7c973c8` passes the authenticated actor into status reads, rechecks task authorization plus agent/responsible-user privacy, and binds agent reads to their originating principal.
- Cross-agent tests require a matching caller profile and the same credential identity, intersect caller and target action policies, and recheck both before execution including approved continuation. The ordinary human approval covers either Ask first policy; self-approval stays denied. Caller-only and shared rate admissions persist without charging one shared bucket twice.
- Intermediate focused runs exposed an expectation mismatch (normal policy denial returns Off), the need to check profile membership independently of broad `tools:use`, and result classification attempting to capture a target agent with the caller's run. The final implementation preserves the actual run identity while retaining the separate test target. Diagnostic failures remain in `/tmp/parity-test-boundaries-green.log`, `/tmp/parity-test-boundaries-green-2.log`, and `/tmp/parity-test-cross-agent-diagnostic.log`; they are superseded by the 16-case passing focused run `/tmp/parity-test-boundaries-green-3.log`.
- **78 API/OpenAPI tests passed** in fresh PostgreSQL (`parity_review_31`): 51 assembled-server actual-auth scenarios and 27 API contracts. Log: `/tmp/parity-test-final-full.log`. Final server typecheck/build and map validation passed (`/tmp/parity-test-final-types.log`, `/tmp/parity-test-final-build.log`, `/tmp/parity-test-final-maps.log`). These replace the earlier 71-test snapshot; no full local test-sweep pass is claimed.
- Companion review also found that token refresh advances `grant.updatedAt` and can erase a saved pending Google service selection. Both new component cases failed before the fix (`/tmp/parity-google-refresh-ui-red.log`). Successful direct/cloud consent now records additive `providerTenant.oauth.consentedAt` metadata; refresh preserves it. The picker compares the pending request against that consent timestamp, using grant creation for legacy metadata rather than treating refresh as new consent.
- **10 focused Google/OAuth tests passed**: eight service-picker cases (including newer/older consent and refresh/legacy behavior) plus two real local-HTTP OAuth protocol cases proving that successful consent is timestamped and concurrent token refresh preserves it. Log: `/tmp/parity-google-refresh-green.log`. The protocol fixture uses its existing board actor injection and does not count as actual-auth agent evidence. JSON metadata is additive; normal migration generation validates that no SQL change is required.


<a name="source-doc-plans-2026-10-13-connection-api-parity--2026-10-26-preserve-policy-and-explicit-grant-tool-access"></a>

##### 2026-10-26: preserve policy and explicit-grant tool access

The review of `70b7c973c8` correctly identified that requiring a caller profile rejects legitimate access through an allow policy or explicit scoped `tools:use` grant. Both actual run-JWT cases failed before the correction (`/tmp/parity-caller-grants-red.log`). The caller's full access decision remains intersected with the target's decision; the narrower profile-only precondition is removed. The negative case now uses a caller-specific Block policy with the target still permitted, proving that another target cannot bypass the caller's actual action restriction. Default broad `tools:use` remains governed by the ordinary evaluator rather than being reinterpreted by this API.

A further real-JWT regression found that the `authKind: none` shortcut could skip comparison of dedicated grant identities (`/tmp/parity-credential-kind-red.log`). Credential identity comparison now applies for every auth label. Both API-key and no-auth-labelled dedicated grants deny before provider invocation when their identities differ. The same responsible-user and target authority, approval, revocation, and rate checks remain in force.

Implementation `52a87697f0` passed **81 API/OpenAPI tests** (54 assembled-server actual-auth scenarios plus 27 contracts) in fresh PostgreSQL `parity_review_33`, log `/tmp/parity-caller-grants-full-green.log`. The earlier profile-only version is superseded by this evidence; its failures and recovery remain above. Final server typecheck and build passed (`/tmp/parity-caller-grants-final-types.log`, `/tmp/parity-caller-grants-final-build.log`). The earlier 18-case focused run passed before adding the no-auth-label regression (`/tmp/parity-caller-grants-green.log`); the final full suite includes all 19 delegated-test cases. Google consent, GitHub UI, and Copilot code are unchanged by this correction.


<a name="source-doc-plans-2026-10-13-connection-api-parity--2026-10-26-bounded-tool-connection-activity-authorization"></a>

##### 2026-10-26: bounded tool-connection activity authorization

Security review found that tool-connection activity repeated a full run capture per returned event, unlike the already corrected chat activity path. The actual run-JWT regression over 100 persisted events (half linked to an inaccessible private task) measured **100 capability decisions and 102 run captures** before the fix and failed (`/tmp/parity-tool-activity-red.log`).

Implementation `e5b8070d2f` creates one management evaluator, shares decisions by task within the bounded page, and passes the current request's read context into each probe. The passing regression proves two capability decisions and at most two run captures, the same 50 visible events, no private event content, and a fresh 403 after revoking audit permission (`/tmp/parity-tool-activity-green.log`). No authority is cached across requests.

**82 API/OpenAPI tests passed** in fresh PostgreSQL `parity_review_35`: 55 assembled-server actual-auth scenarios and 27 contracts (`/tmp/parity-tool-activity-full-green.log`). Server typecheck/build passed (`/tmp/parity-tool-activity-types.log`, `/tmp/parity-tool-activity-build.log`). The earlier red result is retained as the baseline; no full local sweep, live provider verification, or empirical model success claim is added.

<a name="source-doc-plans-2026-10-13-connection-api-parity--2026-10-26-delegated-verification-key-entry-and-ci-rate-assertions"></a>

##### 2026-10-26: delegated verification-key entry and CI rate assertions

Security review found that generic Slack reconnect accepted an agent-chosen signing key while verification reused the saved bot token. A clean actual-key regression reproduced HTTP 200 instead of a human handoff (`/tmp/parity-chat-signing-red-fresh.log`). Source review exposed a second path: actual-JWT generic tool-connection PATCH accepted a replacement signing-key secret reference (`/tmp/parity-chat-binding-red.log`). Both paths are now guarded before persistence. Configure/reconnect returns the saved addressed credential-entry handoff; the generic credential-reference update fails with 403. Tests confirm unchanged refs and the original vaulted signing value, human-session setup, permitted agent bot-token repair, and normal policy/rate checks on test messages.

The first diagnostic used `configure` on an already configured endpoint and returned the expected lifecycle 409 rather than exercising reconnect (`/tmp/parity-chat-signing-red.log`). Reusing that database then hit the known Slack identity fixture collision (`/tmp/parity-chat-signing-red-reconnect.log`). Fresh databases established the two security baselines above. The first full post-fix run passed all 55 authenticated cases but failed an OpenAPI assertion that expected `anyOf` instead of the emitted `oneOf` (`/tmp/parity-chat-signing-full-green.log`). The final clean PostgreSQL `parity_review_41` run passed all **82 API/OpenAPI tests** (`/tmp/parity-chat-signing-final-full.log`). Eight focused native receipt protections also passed in `/tmp/parity-chat-signing-green.log`. Server typecheck/build passed (`/tmp/parity-chat-signing-types.log`, `/tmp/parity-chat-signing-build.log`). No live provider claim is added.

Linux CI run `40415124314` failed two existing rate-admission assertions because persisted admissions now also record the bucket identity used by paired caller/target checks (`/tmp/parity-e5-linux-failure.log`). The local baseline reproduced both failures (`/tmp/parity-rate-bucket-red.log`). Updating the expected shape first used the wrong fixture field (`/tmp/parity-rate-bucket-green.log`); using the actual actor identity then passed all **49 policy service tests** (`/tmp/parity-rate-bucket-final-green.log`). No production rate behavior changed for this correction. The companion preserves the catalog creator-attribution follow-up so the implementation review stays at 99 changed files. Both PRs must ship together. Fresh current-head Linux CI and reviews remain required; no full local test-sweep pass is claimed.

<a name="source-doc-plans-2026-10-13-connection-api-parity--2026-10-26-credential-entry-completion-and-in-flight-revocation"></a>

##### 2026-10-26: credential-entry completion and in-flight revocation

The `c8cc70ae30` review correctly found that an already active, healthy endpoint could satisfy the new credential-entry card without human entry. The actual-JWT Slack baseline failed with an available connection instead of `null` (`/tmp/parity-credential-completion-red.log`). Implementation `805d165bc3` persists opaque per-field generations only for changed protected values, fences old active state in the vault-reference transaction, saves the requested field baseline, and preserves it on retries. Completion requires the requested change, active healthy state, renewed signing verification when applicable, and current task/user/agent authority. No secret or value-derived hash is added to the intent.

The expanded journey proves pending state before human entry, after unrelated bot-token repair, after re-entering the old signing key, after changed entry without verification, and across retries with the original baseline. New verification allows normal continuation; cancellation or responsible-user suspension still denies it. A later fixture assertion initially lost the hidden generation by copying the redacted API setup back into the database (`/tmp/parity-credential-completion-final.log`). The fixture now preserves the persisted setup. Two focused cases and four neighboring real-database Slack/GitHub provisioning, reconnect, rotation and concurrency cases passed (`/tmp/parity-credential-completion-green.log`, `/tmp/parity-credential-completion-neighbors.log`).

An added actual-auth race then suspended the responsible user inside provider authentication. The request returned 403 but had replaced refs (`/tmp/parity-credential-commit-revocation-red.log`). Configuration now reauthorizes before persistence and inside the reference transaction, so revocation leaves the original refs intact. Final **82 API/OpenAPI tests passed** in fresh PostgreSQL `parity_review_48` (`/tmp/parity-credential-completion-qualified.log`), and final server typecheck/build passed (`/tmp/parity-credential-completion-commit-types.log`, `/tmp/parity-credential-completion-commit-build.log`).

The preceding full run had one unrelated rate assertion fail as two calls crossed a minute boundary (`/tmp/parity-credential-completion-final-green.log`). The fixture database recorded consumed counters at 23:35 and 23:36 for the same policy and bucket (`/tmp/parity-credential-completion-rate-window-evidence.log`). Rate cases now freeze only `Date`; transport and asynchronous timers remain real. No production rate behavior changed. The final run above includes all rate cases. Companion Slack authorization/installation map entries now explicitly describe the required addressed-human browser-session and consent step; those individual operations retain source-only evidence. Fresh current-head CI and reviews remain required.


<a name="source-doc-plans-2026-10-13-connection-api-parity--2026-10-26-unavailable-credential-repair-and-distinct-fresh-handoffs"></a>

##### 2026-10-26: unavailable credential repair and distinct fresh handoffs

The exact `805d165bc3` review found three valid regressions. The actual-auth Slack/GitHub baseline reproduced all three in `/tmp/parity-repair-handoffs-red.log`: complete human replacements failed for disabled, deleted and unreadable old signing secrets; a fresh GitHub draft received `reconnect=1`; and a subsequent private-key-only request collided with the broader import request's idempotency key. The red Slack run also reached a consequential test-message failure because the unrepaired corrupt secret remained bound. That is retained as a consequence of failed repair, not a separate provider outage.

Implementation `f70c1a05a3` compares each old protected reference separately. Known unavailable secret/version states and typed provider-client failures count as changed; unexpected errors and company/scope failures still propagate before reference writes. The actual human session repairs all three real persisted secret states. A controlled unexpected resolver fault returns 500 and leaves refs unchanged; this is fault-injected resolver evidence, not a reproduced database outage. Opaque generation and verification requirements remain unchanged.

Saved credential links now use reconnect only for a configured endpoint; fresh GitHub imports retain their webhook-secret form. Idempotency keys include the canonical protected field set and completion mode; matching retries retain their interaction and original generation baseline. The actual run-JWT GitHub journey proves separate broad/private-key handoffs, retry reuse and continued human import. The companion wizard test also submits the fresh saved form and verifies App import rather than reconnect.

Both focused journeys passed (`/tmp/parity-repair-handoffs-green.log`). All **55 actual-auth integration scenarios** then passed in fresh PostgreSQL `parity_review_51` (`/tmp/parity-repair-handoffs-full.log`). That invocation accidentally named a nonexistent OpenAPI test file, so its reported pass covered only the integration module. The correctly named OpenAPI route suite ran separately and all **27 contracts passed** (`/tmp/parity-repair-handoffs-openapi.log`): 82 tests across the two commands. Server typecheck/build passed (`/tmp/parity-repair-handoffs-types.log`, `/tmp/parity-repair-handoffs-build.log`). All **41 GitHub wizard component cases** and UI typecheck passed (`/tmp/parity-repair-handoffs-ui.log`, `/tmp/parity-repair-handoffs-ui-types.log`). Maps and token gates passed (`/tmp/parity-repair-handoffs-maps.log`, `/tmp/parity-repair-handoffs-tokens.log`). Fresh current-head CI and reviews remain required; no live provider or full local sweep claim is added.


<a name="source-doc-plans-2026-10-13-connection-api-parity--2026-10-27-configured-github-entry-and-provisioned-slack-verification"></a>

##### 2026-10-27: configured GitHub entry and provisioned Slack verification

The exact `bf760912fa` companion review found that configured GitHub credential-entry links opened a saved-credential repair screen with no webhook-secret input. Two component regressions failed before the fix (`/tmp/parity-configured-entry-ui-red.log`). The saved form now displays the requested supported fields, submits only nonempty requested values through reconnect, and keeps stored credentials for the remaining fields. It supports private-key, webhook-secret and client-secret entry, all/any completion modes, and legacy links without field metadata. Rotation retains its separate generation/reconciliation flow. All **46 wizard cases**, UI typecheck, UI build and token gates passed (`/tmp/parity-configured-entry-ui-qualified.log`, `/tmp/parity-configured-entry-ui-types.log`, `/tmp/parity-configured-entry-ui-build.log`, `/tmp/parity-configured-entry-tokens.log`).

The API baseline also showed missing field/completion metadata on the immediate and persisted-intent links, and rejected configured GitHub webhook replacement with 422 (`/tmp/parity-configured-entry-api-red.log`). Implementation `9ee6f19c3c` includes canonical credential field names and completion mode in both links. Additional GitHub verification keys are accepted only for reconnect and still require human entry; agents receive the addressed handoff before provider work or vault writes. The actual run-JWT/human-session journey proves that webhook-only entry preserves the private key and client secret, clears old verification, and completes only after new webhook verification and current authority. The first focused corrected run passed (`/tmp/parity-configured-entry-api-green.log`). An intermediate full suite passed 82 tests before narrowing the extension to reconnect (`/tmp/parity-configured-entry-full.log`).

Compatibility review retained GitHub's existing initial-setup secret restriction. The first diagnostic used an unmigrated external database and failed on the absent companies table (`/tmp/parity-configured-entry-initial-boundary-red.log`); that harness requires the repository's normal migration workflow before use. A migrated run then exposed the overly broad initial variant as HTTP500 instead of the existing422, and reproduced the separate Linux Slack failure (`/tmp/parity-configured-entry-neighbors-red.log`). The final credential-key extension is reconnect-only; the existing first-setup restriction remains unchanged.

Companion Linux CI run40423570884, chat2/3, failed automatic Slack provisioning because runtime credential persistence erased the earlier signed manifest-update challenge (`/tmp/parity-bf760-chat-ci-failure.log`). The migrated local regression reproduced the same missing verification timestamp. A provider-owned helper now preserves proof only when the current signing fingerprint and observed callback URL match those exact credentials. The generic vault transaction reads and locks the current setup before deciding whether verification survives; other changed keys retain the verification fence. This is service/provider-fixture evidence, separate from actual-agent authentication coverage. All **eight existing compatibility cases** passed, including automatic Slack challenge preservation, initial GitHub secret rejection, failed manifest-update recovery, reconnect, rotation and concurrency (`/tmp/parity-configured-entry-neighbors-green.log`).

Final **82 API/OpenAPI tests passed** in fresh PostgreSQL `parity_review_56` (`/tmp/parity-configured-entry-final-full.log`), with final server typecheck/build (`/tmp/parity-configured-entry-final-types.log`, `/tmp/parity-configured-entry-final-build.log`). The Vercel personal-credential attribution follow-up is preserved in the companion with its other consent/ownership follow-ups so the implementation remains at 99 files after adding the provider-owned helper. Both PRs must ship together, and that file must be retained in post-squash replay. No broad local sweep or live provider pass is claimed. Fresh exact-head CI and reviews remain required.


<a name="source-doc-plans-2026-10-13-connection-api-parity--2026-10-27-upstream-migration-reconciliation"></a>

##### 2026-10-27: upstream migration reconciliation

Master advanced to `baec3abd67` and took migration0379 for project Git authorization. The only merge conflicts were the generated379 snapshot and journal. Upstream `0379_white_giant_girl.sql` and its complete journal/snapshot were retained; normal `pnpm db:generate` regenerated the additive gateway-token column as `0380_broken_aqueduct.sql` and pruned snapshots to the newest five. Its `ADD COLUMN IF NOT EXISTS` also succeeded on two repeated applications to the already migrated fixture database (`/tmp/parity-0380-idempotence.log`). Migration numbering/safety checks passed (`/tmp/parity-configured-entry-0380-validation.log`); no legacy identity or agent grant is backfilled. The earlier379 names above remain historical evidence for prior revisions.

The merged implementation passed workspace `pnpm -r typecheck` and `pnpm build` (`/tmp/parity-0380-types.log`, `/tmp/parity-0380-build.log`) and all82 actual-auth/OpenAPI cases in fresh PostgreSQL `parity_review_58` (`/tmp/parity-0380-final-api.log`). The published Copilotv62 fixture is byte-for-byte equal to upstream; guidancev63 is unchanged. The combined companion passed **128 tests** (55 actual-auth scenarios, 27 OpenAPI contracts and 46 GitHub wizard cases) in fresh PostgreSQL `parity_review_59` (`/tmp/parity-0380-stack-tests.log`), workspace typecheck/build (`/tmp/parity-0380-stack-types.log`, `/tmp/parity-0380-stack-build.log`), maps and token gates (`/tmp/parity-0380-maps.log`, `/tmp/parity-0380-tokens.log`). Eight Google UI cases passed in `/tmp/parity-0380-google-oauth.log`; its two local-HTTP OAuth cases could not start embedded PostgreSQL and were skipped after suite initialization failed. This fresh attempt does not count as a protocol pass; the earlier ten-case evidence remains historical and fresh Linux CI must run the protocol cases. No full local test-sweep pass is claimed. Full Linux CI and current-head reviews remain required.


<a name="source-doc-plans-2026-10-13-connection-api-parity--2026-10-27-gateway-issuer-policy-private-activity-pagination-and-native-setup-receipts"></a>

##### 2026-10-27: gateway issuer policy, private activity pagination and native setup receipts

The exact `e7aba614fb` review reproduced two gaps. Agent-issued gateway clients selecting another agent checked only that target's tool policy. Four actual-key gateway cases were red for issuer Block, Ask first, post-request Block and rate policy (`/tmp/parity-gateway-issuer-red-qualified.log`); the initial underscore-name fixture mismatch in `/tmp/parity-gateway-issuer-red.log` was diagnostic and did not prove the bypass. Private-only activity windows also ended pagination early (`/tmp/parity-private-pagination-red.log`).

Gateway sessions now retain their actual issuing agent independently from the target. Every tool decision intersects the existing policy evaluator's issuer and target decisions; either Block or Ask first governs the call. Separate admissions are persisted, common rate buckets consume one slot, and approved continuation rechecks current token scope, issuer/user authority, both policies and credential identity before provider dispatch. Durable invocation rows retain the token ID and a server-authored issuer marker, including fail-closed behavior when the token is deleted. A red approval recheck exposed that recordInvocation previously dropped gatewayTokenId (`/tmp/parity-gateway-issuer-green.log`, `/tmp/parity-gateway-issuer-approval-diagnostic.log`); persisting that attribution closed the continuation bypass. Board-issued tokens retain their existing behavior; heartbeat tokens remain independently run-bound.

The expanded gateway journey covers 13 cases: issuer/target Block, ordinary and rate-bounded Ask first, current policy/grant/token revocation after requesting approval, token deletion and narrowed action scope, independent/shared rates, credential identity and board-issued approval compatibility. Twelve cases passed before adding the board compatibility/attribution checks (`/tmp/parity-gateway-issuer-qualified.log`). The board baseline failed when incorrectly treated as delegated authority (`/tmp/parity-gateway-board-compat-red.log`), and the intermediate attribution assertions failed while requestedByAgentId still named the target (`/tmp/parity-gateway-issuer-board-qualified.log`). Correct attribution then exposed five review-context mismatches (`/tmp/parity-gateway-pagination-final-full.log`). The review transaction now checks the acting principal; a 96-case actual-auth/OpenAPI run passed afterward (`/tmp/parity-gateway-pagination-qualified.log`). The existing gateway suite subsequently exposed implicit legacy session actors being compared without the policy evaluator's normalization: four failures and two consequential unhandled rejections (`/tmp/parity-gateway-pagination-neighbors-final.log`). Approval session checks now use that canonical actor normalization.

Activity cursors advance across a bounded examined window even when no rows are visible. The actual-JWT regression traverses 27 private events to reach three older readable events, including tied timestamps, without exposing private event details or scanning all history. The existing page-bounded authorization regression remains green (`/tmp/parity-private-pagination-green.log`).

Superagent then found local subscription checks returning device URL/code into ordinary native mutation receipts. A production-native call_api regression reproduced the unencrypted receipt (`/tmp/parity-local-check-receipt-red.log`). Local check and test-call responses now use the existing sensitive-response path; the real-auth local-login fixture verifies encrypted persistence, exact replay, redacted history and no response asset. Only the browser process is a deterministic fixture; production routes, native bindings, authentication and database persistence remain real. No ambient CLI credentials or provider consent is used.

The final combined API/native run passed **2,119 tests**: 70 assembled-server actual-auth scenarios, 27 OpenAPI contracts and 2,022 native API tests (`/tmp/parity-gateway-pagination-receipts-qualified.log`). Server typecheck/build passed (`/tmp/parity-gateway-pagination-receipts-types.log`, `/tmp/parity-gateway-pagination-receipts-build.log`). Focused existing acceptance suites use separate migrated disposable PostgreSQL URLs through test-only PAPERCLIP_TOOL_GATEWAY_TEST_DATABASE_URL and PAPERCLIP_TOOL_POLICY_TEST_DATABASE_URL; normal Linux embedded execution remains unchanged. All **141 existing gateway/policy tests passed** after the canonical-actor correction (92 gateway and 49 policy-service cases, `/tmp/parity-gateway-pagination-neighbors-qualified.log`). The Vercel OAuth callback ownership follow-up travels with the companion's existing Vercel credential ownership changes to keep the implementation below 100 files. Fresh exact-head Linux CI and reviews remain required; no broad local sweep, live provider setup or empirical LLM success rate is claimed.

The fresh workspace typecheck initially stopped at the migration checker because the sandbox denied tsx its local IPC pipe (`EPERM`, `/tmp/parity-gateway-pagination-stack-types.log`); this is a local execution-permission failure, not a migration or TypeScript failure. The authorized rerun and final stack checks are recorded separately.

Final preserved-stack verification passed **2,165 tests** (70 actual-auth integration scenarios, 27 OpenAPI contracts, 2,022 native API tests and 46 saved GitHub wizard cases) in fresh PostgreSQL `parity_review_73` (`/tmp/parity-gateway-pagination-stack-qualified.log`). Workspace `pnpm -r typecheck` passed with local IPC enabled (`/tmp/parity-gateway-pagination-stack-types-qualified.log`), as did `pnpm build`, maps and UI token gates (`/tmp/parity-gateway-pagination-stack-build.log`, `-maps.log`, `-tokens.log`). The earlier IPC failure remains documented above. These focused suites do not replace the full Linux CI matrix or establish a full local pnpm test:run sweep.


<a name="source-doc-plans-2026-10-13-connection-api-parity--master-refresh-and-published-profile-preservation-2026-10-27"></a>

##### Master refresh and published profile preservation (2026-10-27)

Master advanced to `ea727dc3c2` after the preceding exact-head Linux CI workflows passed. The implementation now includes it in `f9e9661a11342dff41a07603c6d28f90d9d35768`; its diff stays at99files. The conflicts were the Copilot manifest, TypeScript/Rust generated admission, installation regression and v63 attestation. Published upstream v62 and v63 fixtures remain byte-for-byte unchanged. The combined delegated guidance now uses v64 with digest `sha256:22e31f95ef972bcead98a4a707c9f33433558fd111e390e027a2bbb4346e112a`. The earlier guidance-v63 digest above is historical. Current master GitHub replay and chat continuation repairs are retained.

The existing installation source-identity assertion failed against unchanged published v63 because the delegated runtime guidance source differed (`/tmp/parity-ea727-profile-preservation-red.log`:59pass,1fail). The normal identity generator produced the new v64 attestation and shared TypeScript/Rust data; its check and all61installation cases pass (`/tmp/parity-ea727-profile-green.log`). The added case pins published v63 bytes and rejects its historical identity for current launch.

The refreshed implementation passed all97 actual-auth/OpenAPI cases (70+27, `/tmp/parity-ea727-auth-contracts.log`), all141gateway/policy cases (`/tmp/parity-ea727-neighbors-qualified.log`), workspace typecheck and build (`/tmp/parity-ea727-typecheck.log`, `/tmp/parity-ea727-build.log`). Test setup initially found an occupied fixed localhost port; Docker then assigned a fresh localhost port. The first neighbor-suite migration command could not resolve the root `tsx` package and ran against an uninitialized fixture schema; those setup failures are retained in `/tmp/parity-ea727-neighbors-migrate.log` and `/tmp/parity-ea727-neighbors.log`. Using the built database package initialized the separate disposable test database and the unchanged141cases passed. No schema guard, assertion, policy or provider receipt was weakened. The fixture container was stopped and removed after verification. Full local test-sweep success is not claimed; fresh exact-head Linux CI and reviews are required after both pushes.

The companion merge preserves both upstream chat-recovery recipes and the delegated configuration/voice access entries. All38own companion files and their complete patch were backed up before refreshing the stack. Consent/catalog/Vercel credential ownership and callback, UI and docs remain part of this companion.

The refreshed combined stack passed all341cases in the five affected connection intent, Google Workspace, AppsConnect, policy and GitHub setup UI suites (`/tmp/parity-ea727-stack-ui.log`). Workspace typecheck/build, map structure and token gates also pass on the preserved combined source (`/tmp/parity-ea727-stack-typecheck.log`, `/tmp/parity-ea727-stack-build.log`, `/tmp/parity-ea727-maps.log`, `/tmp/parity-ea727-tokens.log`). No fresh local OAuth protocol pass or live provider acceptance is claimed by those UI/static results; fresh Linux CI must qualify this successor head.

<a name="source-doc-plans-2026-10-13-connection-api-parity--slack-caller-policy-and-human-identity-handoff-completion-2026-10-27"></a>

##### Slack caller policy and human identity handoff completion (2026-10-27)

Greptile's review of `f9e9661a11` found two valid gaps. Slack test sends selected only the endpoint's assigned agent for tool policy, so a blocked caller could use another allowed agent's endpoint. A `confirm_identity` card also treated healthy App credentials as sufficient without a current link for its addressed human. Actual bearer-authenticated regression cases reproduced both linked-account messages and identity invitations sending under a caller Block, and a healthy unconfirmed GitHub handoff satisfying early (`/tmp/parity-slack-identity-qualified-red.log`: three failing tests). The first diagnostic reused one bot token across endpoint fixtures and correctly hit the existing credential-identity conflict; assigning unique fixture tokens/workspaces exposed the invitation bypass without changing the guard (`/tmp/parity-slack-identity-red.log`).

Implementation `2ecd6451d0` evaluates both caller and target with the existing tool-policy service, preserves actual-caller audit attribution, denies either Block or Ask first decision before dispatch, applies independent rates and shares only identical versioned rate buckets. Identity handoffs require a linked identity for the exact company, endpoint, addressed user, provider and provider account, in addition to the existing health and current-management checks. The existing human GitHub OAuth journey now proves that the callback alone is insufficient and explicit human confirmation unlocks the identity requirement. Missing, pending, revoked, expired, wrong-user and wrong-account links leave the handoff blocked. A worker sweep with no link leaves the card pending and creates no continuation delivery.

The focused run passed four test cases, including twelve Slack caller/target/recipient combinations (`/tmp/parity-slack-identity-qualified-green.log`). The intermediate repaired-code run failed only the new audit assertion's incorrect top-level agentId projection; the legacy audit stores it in details.agentId, which the corrected assertion now verifies (`/tmp/parity-slack-identity-green.log`). A fresh PostgreSQL database then passed all **99 API/OpenAPI tests** (72 actual-auth scenarios and27 contracts) in `/tmp/parity-slack-identity-suite.log`. The same command selected the existing continuation suite, but its50cases were skipped because embedded PostgreSQL could not start on this host; they are not claimed as passing and remain a fresh Linux CI obligation. Actual-auth fixtures exercise the changed identity finder and sweep against disposable real PostgreSQL. Workspace typecheck and build passed (`/tmp/parity-slack-identity-typecheck.log`, `/tmp/parity-slack-identity-build.log`). No full local sweep or live provider consent is claimed. All38companion files and their patch were backed up under `/tmp/parity-pre-slack-identity/` before carrying these parent repairs into the companion.

The preserved combined companion source also passes the four focused real-auth Slack/GitHub/continuation tests in another fresh PostgreSQL database (`/tmp/parity-slack-identity-stack-qualified.log`), workspace typecheck/build (`/tmp/parity-slack-identity-stack-typecheck.log`, `/tmp/parity-slack-identity-stack-build.log`) and map validation (`/tmp/parity-slack-identity-maps.log`). All38own files remain;35retain identical bytes and only the two chat maps and this qualification record add evidence. The addressed findings PRRT_kwDORclPyM6wijEE and PRRT_kwDORclPyM6wijEG have evidence replies4384927765 and4384927895 and are resolved. Fresh exact-head CI and all reviewer gates are still required; resolving threads does not supply a new Greptile score or external assessment.

---

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades"></a>

## Daytona agents across server upgrades

来源 `doc/plans/2026-10-21-daytona-hot-upgrades.md`

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--daytona-agents-across-server-upgrades"></a>

### Daytona agents across server upgrades

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--goal-and-boundary"></a>

#### Goal and boundary

Upgrade the main Paperclip server while native agents keep running in their
existing Daytona sandboxes. A server outage of up to five minutes may delay
server-dependent tools and queued launches, but must not interrupt the provider
turn, create a replacement run, repeat completed effects, or require an operator
to pause admission. This chat delivers implementation and a tested, reviewable
PR. Production rollout is a separate endpoint.

The server is replaceable; Postgres retains coordination authority. The sandbox
retains the running process, provider session, and local event outbox. Durable
reconnection does not mean uninterrupted HTTP service while the only web server
is offline. Database loss, destroyed sandboxes, incompatible protocol changes,
and legacy server-owned stdio adapters are outside this first contract.

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--acceptance-matrix"></a>

#### Acceptance matrix

| Case | Required result | Evidence |
| --- | --- | --- |
| Active Daytona run, graceful server replacement | Same run, sandbox, runner PID/start identity, provider session and turn | Before/after identity and independently read receipts |
| Controller crash and empty replacement controller disk | Recover authenticated authority from Postgres; no duplicate provider start | Separate controller generations and unavailable original files |
| Five-minute outage during computation | Runner and provider stay alive; unacknowledged output retained and replayed | Real-process outage test plus persisted ordered events |
| Server-dependent tool pending across disconnect | Wait/reconcile without replaying an uncertain external effect | Tool receipt and invocation count |
| Completion during outage | Final result and workspace commit once after reconnect | Postgres result/finalization records and saved output |
| New work before/after replacement | Accepted queued work resumes automatically; no global pause required | Second run reaches useful completion |
| Concurrent old/new controllers | Only the current fenced owner may issue commands/ACK events | Postgres lease race and stale-writer tests |
| Existing runs and differing server/runner artifacts | Preserve admitted execution and runner identity; unsupported historical state remains explicit | Compatibility and artifact-identity tests |
| Explicit Stop and changed authority | Recovery cannot undo cancellation or bypass company/budget controls | Stop/reconnect and cross-company negative cases |

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--lean-recovery-revision"></a>

#### Lean recovery revision

The per-output Postgres journal and its 20 ms batching timer are superseded.
Persist authentication, commands/results, pending requests, and lifecycle/result
events before exposing their effects. Streaming `item.delta` events do not enter
the recovery checkpoint. Usage updates are coalesced into the next control
checkpoint. The existing run-log/accounting paths remain their owners. Remote controller
cache files also skip per-chunk writes; local-only controllers retain their full
file journals. Control changes retain file and database durability barriers.

The runner already persists its acknowledged source sequence. Bind that value
into the authenticated reconnect challenge so a replacement controller can skip
previously acknowledged streaming output without pretending it retained those
bytes. Unacknowledged events still replay from the runner's existing disk outbox.
This is recovery of the same running agent, not a second durable transcript.
The runner must explicitly support this authenticated cursor contract; never
trust the unauthenticated hello or silently downgrade a sparse checkpoint.

| Outcome | Evidence required | Remaining work |
| --- | --- | --- |
| No recovery DB transactions during ordinary output streaming | 64 streamed chunks: zero external callbacks and unchanged controller cache | Passed |
| Empty-controller recovery across an output-only cursor gap | Both real-Postgres variants preserve runner/provider/turn across a 64-event cursor gap | Passed |
| Tool/result safety remains durable | 95 Rust durability tests; focused server and controller suites | Passed |
| Recovery state stays bounded and preserves current session/turn anchors | Full-window retention and warm-handoff controller tests | Passed |
| Five-minute outage still meets the original contract | First lean proof passed in 339.39 s; final cache optimization proof tracked in PR | Verification tracked in PR |

The tradeoff is explicit: the checkpoint no longer supplies a duplicate copy of
every displayed output chunk. Recovery-critical state remains durable; a crash
can leave a tail gap in display output not yet projected to the existing run log.
No provider turn or uncertain business operation may be restarted to fill it.

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--findings-at-kickoff"></a>

#### Findings at kickoff

Base: `eaacadeba3`; worktree `/Users/dotta/.codex/worktrees/a2c4/paperclip`;
branch `codex/daytona-hot-upgrades`.

- Native graceful shutdown already detaches instead of cancelling provider work.
- `native_run_finalizations` stores controller ownership and recovery generations;
  `heartbeat_runs` stores admitted execution and session checkpoints.
- The actual runner transport's authentication leases, command journal and event
  cursor live in `control-plane-state.json` on the controller. Recovery explicitly
  rejects a remote run when that root is missing. Existing same-directory tests
  do not prove replacement-container survival.
- Remote runner and outbound ingress recovery windows are 120 seconds.
- Transport recovery constructs expected runner identity from the current binary;
  an upgrade must retain the admitted running artifact's identity instead.
- Controller takeover currently probes controller PIDs locally; this is not
  sufficient ownership proof across different containers.

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--architecture-and-delivery-sequence"></a>

#### Architecture and delivery sequence

1. Retain the native execution lifecycle and PRP protocol. Add durable controller
   persistence at the transport's effect boundary: authentication, commands and
   control-event acknowledgements must be recoverable before becoming visible to the peer.
   Streaming output uses the authenticated cursor contract described above.
   Use a company/run-bound, versioned Postgres record with controller fencing;
   keep connection credentials encrypted with the instance secret provider.
   Local files become a materialized cache for existing parsers and diagnostics.
2. Restore that state before remote reattachment; retain the admitted runner
   artifact and execution input. Prove remote PID/boot/start identity through the
   existing sandbox probe. Never infer remote liveness from controller-local PIDs.
3. Give remote runners a recovery window covering the agreed outage plus bounded
   reconnection. Release controller authority on graceful detach and use bounded
   expiring authority after crashes. Preserve Stop and terminal-result precedence.
4. Qualify reconnect, command/event replay, empty-disk recovery and overlapping
   owners at the narrowest faithful layer. Then exercise the assembled server and
   a disposable Daytona run, followed by required repository checks and PR review.

First experiment: existing real-runner restart coverage with the controller state
directory unavailable to its successor. A same-PID assertion plus exactly one
provider `turn/start` distinguishes adoption from interruption-and-resume.

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--state"></a>

#### State

Boundary revision requested after review of `1122b3f887`: keep checkpoint
encoding, validation, command classification, and filesystem restoration in the
runner package. The server persistence adapter receives opaque records plus run,
predecessor, artifact, and execution-command metadata; it retains encryption and
transactional lease enforcement. Tool receipt recovery moves behind the existing
tool authority and its revocable session epoch. Heartbeat asks native runtime for
expired recoverable runs without interpreting checkpoint storage markers.

These extend the existing persistence callback and tool authority rather than
introducing another provider abstraction. Local runners without a persistence
callback retain their existing path. Verify opaque checkpoint round-trips and
malformed persistence, receipt recovery under current authority, expired-owner
discovery, external drivers, and actual empty-controller process recovery.

Prior head CI/typecheck/build passed. Its initial review was 5/5; a delayed review
reported 4/5 for the API receipt shape fixed by this boundary revision. Both hosted
Daytona campaigns (39613279281 and 39616972414) stopped before sandbox launch
because the trusted image builder exhausted disk. That live acceptance gap
remains; this boundary revision does not change fleet settings or image workflows.

Implementation is in draft PR https://github.com/paperclipai/paperclip/pull/17097.
No production deployment has been performed.

Verified locally with real PostgreSQL and the Rust runner, using a scripted Codex
provider (not a live model):
- 125 controller protocol tests passed (`/tmp/daytona-core-final.log`).
- 84 affected server ownership/transport/shutdown tests passed
  (`/tmp/daytona-focused-server-tests.log`).
- Encrypted journal restore and stale-owner rejection passed
  (`/tmp/daytona-db-checkpoint-test.log`).
- Empty controller filesystem recovery passed, including a real 300-second
  outage, identical runner/provider PIDs and start identity, identical active
  session/turn, and exactly one provider turn start. The replacement did not have
  the old runner executable (`/tmp/daytona-five-minute-test.log`, 326.34 seconds).
  The fixture's initial missing simulated provider-home failure was corrected;
  that failed attempt remains in `/tmp/daytona-empty-disk-test.log`.
- Full workspace typecheck and production build passed.
- Real remote executor warm continuity and actual controller SIGKILL recovery
  passed against isolated Linux/Postgres, including three turns and idle close
  (`/tmp/daytona-remote-warm-final.log`, `/tmp/daytona-remote-hard-final.log`).
  Qualification found and fixed two journal ownership defects: the pre-attachment
  snapshot needs the current controller's successor lease, and each attachment
  must bind its writer to the new run. The first idle-close attempt also exposed
  the missing `runner.suspend` maintenance command. Those failed attempts remain
  in the preceding `/tmp/daytona-remote-*.log` files. A separate stale Docker
  port attempt was a test setup failure; the port is re-read after reset.
- 36 heartbeat recovery tests passed, including delayed lease expiry, Stop,
  and foreign-server shutdown (`/tmp/daytona-reaper-tests-final.log`). The first
  added-test attempt failed fixture FK cleanup after the assertions; cleanup
  now removes the finalization row before its run.

The final ownership implementation also passed the real five-minute repeat
(`/tmp/daytona-five-minute-final.log`, 323.85 seconds). External Dot/Muse driver
coverage passed 24 tests, including restoring an empty controller directory and
retaining the old running artifact without its executable. Review identified
same-server detach fencing and read-only API response recovery gaps. Detach
markers now identify each request and clear only after a settled predecessor and
verified recovery claim; lease-loss callbacks also match their exact lease owner.
Safe API reads re-enter the current tool authority. Same-server qualification
exposed a stale warm-cache override that could create an extra provider turn;
restart recovery now selects the Postgres run checkpoint. Its regression
intentionally corrupts the local warm projection and asserts one provider start.
The failed fixture attempts retained in `/tmp/daytona-same-server-*.log` include
controller-local artifact paths and incomplete remote workspace metadata;
`/tmp/daytona-same-server-review-final4.log` records the extra-turn failure. Copilot's source-bound identity moves to v54
while retaining v53 decoding compatibility. CI found two peer mocks missing the
new persistence methods; the corrected permission suites passed 27 tests.

Boundary revision verification:
- 147 protocol and external-driver tests passed, including opaque checkpoint
  restoration and rejection of missing, malformed, and misidentified records.
- 45 real-HTTP tool tests passed. The new recovery assertion exposed a pre-existing
  receipt representation mismatch (`operationId` versus `apiOperationId`). The
  tool authority now shares application-response conversion with live dispatch;
  the transport owns semantic-envelope construction for both paths. Encrypted
  receipts, disabled API access, and paused-agent rejection passed. The initial
  failure is retained in `/tmp/daytona-boundary-api.log`.
- 61 heartbeat and ownership regressions passed; 91 permission/Copilot tests passed.
- The real 300-second outage passed in 321.93 seconds with the same runner/provider
  and no old controller storage (`/tmp/daytona-boundary-five-minute.log`).
- Same-server stale-cache recovery passed three turns and idle suspension in
  disposable Linux (`/tmp/daytona-boundary-warm.log`, 28.13 seconds).
- Workspace typecheck and build passed. Initial sandbox-only socket tests and pnpm
  bootstrap were denied local sockets/network; the same commands passed with the
  needed permissions. The transport parity test initially compared a private
  callback marker; its public result/error assertions now pass.

Current-head CI and review must run after the boundary commit. Full hosted Daytona
acceptance remains blocked by image-builder disk exhaustion in both campaigns:
https://github.com/paperclipai/paperclip/actions/runs/39613279281 and
https://github.com/paperclipai/paperclip/actions/runs/39616972414.
Neither launched a sandbox. After supplying sufficient disk in the trusted image
builder, rerun only `everyday-workflows.runner-codex.daytona.recover-controller`.
Keep its empty-controller-cache fault and acknowledgement enabled. No third
unchanged campaign, shared fleet change, or production deployment was attempted.

Operational prerequisites: retain the same Postgres database and instance secret
master key across replacement. A first rollout cannot extend the reconnect grace
already baked into a runner launched by the previous release; the new contract
applies to runners admitted with durable controller persistence and the new grace.


<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--integration-with-plugin-owned-workspaces"></a>

#### Integration with plugin-owned workspaces

Master added plugin-owned Runner admission in #16978 during verification.
The plugin task owner now uses the existing execution driver's adoption contract.
It verifies running status and exact durable identity, reacquires the authenticated
connection, and preserves the original task lease. It owns task protocol parsing,
stop confirmation, and credential/session settlement. Heartbeat dispatches the
recovery claim without interpreting plugin state. The environment orchestrator
continues to enforce current company, agent, run, workspace, and lease ownership.

The shared driver permits absent OS process identifiers for provider-owned tasks;
local and sandbox consumers keep their real process identifiers and probes.
Adoption uses the persisted running artifact and does not prepare or submit a
new process. Before attachment, the plugin owner reauthorizes the checkpoint's
configuration ID through the existing `check_project_auth` operation using current
project IDs, including when the IDs are unchanged but grants have been revoked.
The runner's optional adoption hook requires a configuration bound to the exact
execution; it does not require controller-local launch preparation files. Existing
consumers without that hook retain their preparation/authorization callback and
fail closed if its cache is missing. Ordinary launch and dead-process
recovery retain their existing preparation checks. A plugin run without the new
Postgres journal retains the historical recovery path.

The first focused run passed 147 tests and failed the new parameterized fixture
because it reused an issue identifier. The next run passed executor adoption
checks but exposed the fixture's missing explicit process owner and artifact.
Both setup defects are corrected; the real prepared-runner empty-disk case then
passed. Logs: `/tmp/daytona-plugin-focused.log`,
`/tmp/daytona-plugin-recovery-recheck.log`, and
`/tmp/daytona-plugin-prepared-recheck.log`. Initial typecheck failures from the new
claim variant and a test mock's narrowed option type were corrected in place.

The earlier broad matrix at boundary head `604395ce4c` completed all server,
serialized, UI, CLI, database, adapter, and plugin lanes, with four failures in
unchanged tests: Discord's child-process deadline, two CLI timeouts, and Gemini's
skill-root refresh timeout. The Discord file passed all 74 tests on an isolated
rerun; its identical base child script passed eight diagnostic runs. Both CLI
cases passed serially with their original timeouts. The full adapter/plugin lane
passed when rerun alone, including all 1,883 adapter-utils tests. No test or timeout
was changed for these retries. The initial causes remain unestablished; the first
matrix is not a clean pass. Evidence remains in
`/tmp/daytona-boundary-test-shards/` and `/tmp/daytona-boundary-recheck-*.log`.

GitHub's October 21 PR/webhook incident kept PR #17097 on old head `1122b3f887`
after remote branch `604395ce4c` was confirmed. Its old checks and delayed review
do not verify this revision. Current-head CI/review and hosted Daytona acceptance
remain separate requirements; no production upgrade has been performed.

The plugin-compatible revision passed 884 affected executor, task-owner, SDK,
lease, and restart tests, 180 durable protocol/Copilot tests, and 18 external
runner tests. Workspace typecheck and production build passed, followed by a
clean server typecheck after the final fixture edit. Logs are
`/tmp/daytona-plugin-regressions.log`, `/tmp/daytona-plugin-runner-regressions.log`,
`/tmp/daytona-plugin-external-regressions.log`, `/tmp/daytona-plugin-final-types.log`,
`/tmp/daytona-plugin-server-final-types2.log`, and `/tmp/daytona-plugin-build.log`.
The separate five-minute prepared-task run writes its result to
`/tmp/daytona-plugin-five-minute.log`; the PR records that final result.

The prepared-task five-minute outage passed in 322.32 seconds, preserving the
same real runner/provider and active turn with exactly one provider start.
The final heartbeat/workspace regression set passed 453 tests.
While these checks completed, master #17088 published Copilot v54 and v55.
The integration preserves both historical identities and binds this PR's
transport changes as v56. The only transport merge addition from master selects
the completion tool's bridge schema; this PR's recovery implementation remains.

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--recovery-of-api-backed-tools"></a>

#### Recovery of API-backed tools

The fresh review of `da19b2871a` identified completed `comment_on_task` and
`write_task_document` writes that recovery could not find in the API receipt
store. Inspection found the same gap for `hire_agent`. The tool authority now
owns shared request conversion for live dispatch and recovery, including schema
normalization before receipt hashing and the existing response conversion.
Completed receipts return the original response without another HTTP write.
Missing, pending, or mismatched receipts remain unresolved; current run authority,
API enablement, and work-mode checks still apply. Safe task API reads re-enter
normal execution and authorization.

The first regression run reproduced both task-write failures. Its hiring case
instead failed because the fixture lacked explicit agent and responsible-user
creation grants; the fixture now establishes those grants. The initial evidence
is retained in `/tmp/daytona-api-alias-before.log`. The regression recreates the
authority after a real HTTP mutation and compares persisted effects before and
after receipt recovery, with missing/pending/changed-input, disabled-access, and
paused-agent cases.

All 2,048 real-HTTP, API-contract, and tool-authority tests passed after the fix,
including all three completed-write cases, and server typecheck passed. Logs:
`/tmp/daytona-api-alias-tests.log` and `/tmp/daytona-api-alias-types.log`.

CI at `84f80db58f` caught a recovery compatibility regression: normalized API
validation threw for an unknown operation where recovery previously returned no
recoverable result. Recovery now preserves that behavior for an absent API
operation while propagating other validation and authority failures. The broader
restart integration test covers this case. The hire regression compares stable
agent identity fields so asynchronous agent setup cannot affect its duplicate
creation assertion.

The same CI attempt also failed the unchanged browser draft-restoration test at
`board-attachment-receipts.spec.ts:358` (expected the full newer draft, received
`nding.`). That fixture assigns no agent and never starts a runner. The cause is
unestablished; its original job log is `/tmp/daytona-alias-e2e-job.log`. Runner
failure evidence is `/tmp/daytona-alias-runner-ci.log`.

The compatibility fix passed all 2,079 API/tool-authority and real-process restart
tests (five Docker-only cases skipped), plus server typecheck. This includes the
unknown-operation regression and the completed API-backed write regressions.
Logs: `/tmp/daytona-api-recovery-compat-tests.log` and
`/tmp/daytona-api-recovery-compat-types.log`.

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--checkpoint-cost-reduction-after-durable-harness-research"></a>

#### Checkpoint cost reduction after durable-harness research

The runner retains ownership of serialization and batching. Checkpoint v2 moves
the changing cursor out of the authority header and removes the historical key
arrays. Its callback supplies an atomic delta plus exact evictions; the server
keeps encryption and owner fencing. Ordinary events group at 32 events, 256 KiB,
or a 20 ms timer. Semantic input and priority-zero events remain immediate
barriers. No acknowledgement precedes persistence. This does not adopt replay of
unknown external effects, change provider process ownership, or add a workflow
service. Local journal writes and the application commit callback still run per
event; metadata mutations still capture the full bounded checkpoint.

The existing backup expiration owner also expires old, unreferenced checkpoints
from Postgres. It uses the existing maintenance schedule and settings. It checks
the whole session's runs, closed issues, finalization, environment leases, and
resume pointers before locking and retiring controller generations. It does not
need the old controller disk. Protected sessions remain retained beyond the age
threshold. Business history and receipts are not deleted.

On a fixed 4,096-event protocol fixture, the previous header is 54,460 bytes;
the new cursor is 79 bytes. For one new event with one eviction, changed plaintext
record payload falls from 55,281 to 900 bytes (98.4%). The eviction predicate uses
one removed key instead of 4,097 retained keys. A controlled 32-event burst makes
one checkpoint commit with 33 records instead of 32 checkpoint commits. These are
fixture byte and transaction counts, not production throughput, WAL, encryption
size, CPU, or cost measurements. Low-rate events may still commit individually.
Reproduce the size comparison with `PAPERCLIP_CHECKPOINT_COST_REPORT=1` and the
`keeps the checkpoint header` test in the runner package; use Vitest's
`--disableConsoleIntercept` to print the report.

Initial verification: 133 controller protocol tests passed; 60 Postgres/restart
and retention tests passed with five Docker-only cases skipped. Workspace
typecheck and production build passed. The first pnpm invocation failed to fetch
its pinned version, and sandboxed socket tests/typechecks were blocked by EPERM;
the installed pnpm 9.15.4 and explicit local-socket access resolved those setup
failures. Evidence: `/tmp/checkpoint-batch-tests.log`,
`/tmp/checkpoint-postgres-tests.log`, `/tmp/checkpoint-cost-comparison.log`,
`/tmp/hot-upgrade-cost-typecheck.log`, and `/tmp/hot-upgrade-cost-build.log`.
The five-minute proof, full suite, and current-head PR review are recorded below
when complete. Hosted Daytona qualification remains a separate outstanding gate.

Master integration for the cost update preserves published Copilot v56/v57 and
binds this branch's transport changes as v58. Master used migration 0371, so the
checkpoint table is regenerated as additive, idempotent migration 0372 using
master's complete snapshot. Both restart test faults remain: discard controller
cache for the explicit remote recovery cell and crash after result for the
finalization cell. They cannot be combined. The first full local suite was
interrupted to integrate these conflicts and is not recorded as a pass.

The optimized checkpoint revision passed the 300-second empty-controller-disk
prepared-task test in 322.93 seconds (`/tmp/hot-upgrade-cost-five-minute.log`).
The same real runner/provider process and active turn survived with one provider
start. This run started before the master merge. The merged branch subsequently
passed 62 Postgres/restart/retention tests with five Docker-only skips. A new
server integration fixture initially accessed runner-private store save methods;
workspace typecheck rejected that fixture. It now exercises the public opaque
checkpoint delta contract directly instead of expanding the production interface.

The merged protocol/transport suite passed 490 tests. Full workspace typecheck,
production build, and runner E2E typecheck passed. Final retention discovery uses
a partial index over checkpoint header rows (migration 0378), so it does not
need to enumerate event payloads or historical runs with no retained checkpoint.
Fresh Postgres verification with that migration passed all 62 restart, delta,
and retention tests (five Docker-only skips). Migration safety/numbering and
server typecheck passed; the final snapshot set is 0369 through 0373.
Logs: `/tmp/checkpoint-merged-protocol-tests.log`,
`/tmp/hot-upgrade-cost-final-typecheck.log`, `/tmp/hot-upgrade-cost-merged-build.log`,
`/tmp/hot-upgrade-cost-e2e-types.log`, `/tmp/checkpoint-final-postgres-tests.log`,
`/tmp/checkpoint-final-migrations.log`, and `/tmp/checkpoint-final-server-types.log`.

All 52 CI checks outside Greptile passed at `f8f9db0c48` (four intentional
skips). Greptile identified a recovery defect: a missing document during an
offline controller interval could fail the recovered transport. Known read
errors now return the same failed-tool envelope as live calls. The product tool
authority owns this classification; it rechecks its lease and run before
settling the error. Unknown failures, revoked authority, and uncertain writes
remain fenced. The new regression initially asserted `task` instead of the
existing `activeTask` response field; the assertion was corrected without
changing the production response contract. Logs:
`/tmp/checkpoint-recovered-read-tests.log` and
`/tmp/checkpoint-recovered-read-final-tests.log`.
The final restart, tool-authority, and API integration verification passed 110
tests (five Docker-only skips); server typecheck also passed.

The merged full local suite found four failures in unchanged tests: two chat
integration cases (ambiguous Slack retry and attachment-only Telegram failure),
a workspace port-conflict case, and a wrong-company gateway revocation case.
All four passed isolated reruns without source or timeout changes. Their
original causes remain unknown, and the full invocation is not a clean pass.
Original evidence: `/tmp/hot-upgrade-cost-merged-full-tests.log`. Rerun evidence:
`/tmp/checkpoint-unrelated-chat-recheck.log` and
`/tmp/checkpoint-workspace-gateway-recheck.log`.


Lean revision verification so far: 64 ordinary text events produced zero external
checkpoint callbacks, and a fresh controller directory recovered the authenticated
cursor before accepting event 65. Both real Postgres empty-disk variants passed
with 64 acknowledged chunks absent from the DB checkpoint, unchanged runner and
provider identities, one turn/start, and one post-restart steer. All 95 Rust
durability tests passed. Workspace typecheck and production build passed.
The first focused invocations selected the previous staged release binary; they
were interrupted (exit 130), then the current binary was built and staged before
rerunning. The first controller invocation also found an obsolete batch-close
hook after timer removal; that hook was removed before the 132-test passing run.
Logs: `/tmp/lean-controller-tests.log`, `/tmp/lean-rust-durable-tests.log`,
`/tmp/lean-postgres-empty-disk-fresh.log`, `/tmp/lean-workspace-typecheck.log`,
and `/tmp/lean-workspace-build.log`. The five-minute proof and broader revised
suites are tracked separately; prior-head CI is not evidence for this revision.


The lean protocol/transport suite passed 422 tests. A 300-second outage with the
controller directory deleted passed in 339.39 seconds total, before the final
cache optimization. After merging master `92cfd701c3`, all 69 Postgres restart and
retention tests passed (five Docker-only skips), and workspace typecheck/build
passed. An additional server recovery/tool run passed 87 tests, with 35 external
warm-transition-fixture cases and five Docker-only cases skipped.

The final cache optimization stops remote-controller file writes for ordinary
text/usage as well as Postgres checkpoint calls; the runner owns the durable ACK
and unacknowledged outbox. Control commits remain durable. Local-only controllers
keep their existing full file path. The policy persists through warm handoff.
The focused controller/permission suite passed 162 tests and runner typecheck
passed. CI at `66e980561d` exposed 21 permission-ordering timeouts: mocked peers
omitted the new recovery-cursor property, making their pump cursor NaN. Both
permission mocks now declare and implement that property; production fallback
behavior was not weakened. Logs: `/tmp/lean-ci-runner-failure.log`,
`/tmp/lean-final-controller-permission-tests.log`,
`/tmp/lean-merged-postgres-retention.log`, and `/tmp/lean-five-minute-proof.log`.
Fresh final-cache five-minute evidence, full-suite results and current-head CI
are recorded in the PR's Verification section rather than inferred from prior
commits. Hosted Daytona remains unqualified because its builder failed before
sandbox launch.


<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--lean-design-review-follow-up"></a>

##### Lean-design review follow-up

The final cache revision passed a 300-second outage with the controller directory
deleted in 327.36 seconds total. Logs: `/tmp/lean-final-five-minute-proof.log`.
Workspace typecheck/build also passed at `7ca5e0b890`.

Review found a stale Copilot v58 digest assertion and idle checkpoint scans. The
assertion now matches the generated identity; all 55 installation tests passed.
Recovery reuses the existing active-run inventory and queries checkpoints only
for expired, untracked native controllers. Empty/terminal inventories create no
extra query. Startup remains the first recovery path; the existing orphan cadence
retries only concrete unresolved active ownership.

Checkpoint retention is now explicitly opportunistic at startup, using the shared
delivery coordinator for bounded pages, failure retry, drain/resume, and shutdown.
Seven days is a minimum age, not a cleanup deadline. Protected or newly eligible
records wait until the next restart. This avoids adding notifications to every
run/issue/session/lease writer or a permanent cleanup scan. The original hourly
filesystem cleanup is unchanged and never queries database checkpoints. Live
ownership, saved resume pointers, and late-writer fencing remain protected.

The focused real-Postgres recovery/retention suite passed 70 tests, including
three former hourly periods with no additional DB reads for empty storage or
retained history, next-startup cleanup, and startup drain/resume. Logs:
`/tmp/lean-idle-recovery-retention.log`, `/tmp/lean-copilot-digest-tests.log`.

The final recovery/retention rerun passed 71 tests, adding a blocked-disposition
case so the reused inventory cannot overwrite native recovery's fresh decision.
Startup wiring passed 39 tests. A parallel retention invocation hit the existing
20-second embedded-Postgres setup timeout before tests; the subsequent isolated
rerun passed. Logs: `/tmp/lean-final-idle-tests.log` and
`/tmp/lean-startup-retention-tests.log`. Workspace typecheck/build passed after
startup wiring; final-head validation is tracked in the PR.

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--warm-attachment-ownership-2026-10-24"></a>

##### Warm attachment ownership (2026-10-24)

Checkpoint record identity follows the attached PRP run. Its write lease follows
the currently admitted business run. These identities differ while a replacement
controller adopts a completed warm session before attaching the next turn. Both
plugin tasks and built-in drivers use the same registration helper, and a reused
backend resolves current authority when it registers instead of capturing the
previous run's lease. Losing that authority still fences subsequent writes.

The recovery integration suite accepts `PAPERCLIP_TEST_DATABASE_URL` for an
explicit disposable Postgres instance when native embedded Postgres is unavailable.
It creates and removes a fresh database for each invocation; it does not reuse the
URL's database as fixture storage. This option changes test setup only.

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--claim-to-attachment-lease-lifetime-2026-10-24"></a>

##### Claim-to-attachment lease lifetime (2026-10-24)

A durable remote recovery starts renewal immediately after each claim commits,
before the remainder of the recovery scan, audit writes, or heartbeat preparation.
Preparation and the native executor share one timer for the same authority. Each
releases its own reference; failed scans release undispatched claims. Renewal
never queues behind a pending SQL operation and cannot revive an expired lease.
A lost remote authority detaches without stopping its sandbox execution.

The real-Postgres regression waits past the original claim expiry without editing
that lease, transfers the renewal reference to execution, and verifies a competing
controller cannot take over. Unit gates prove one renewal per interval and zero
SQL after the final release. The plugin adoption lifecycle fixture now uses the
current `adoptIdentity` contract and cleans up its owned database.

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--renewal-isolation-and-bounded-waits-2026-10-24"></a>

##### Renewal isolation and bounded waits (2026-10-24)

Native renewal uses the existing two-connection liveness pool, shared per database
client with legacy controller renewal. It does not queue behind unrelated
application queries. Each attempt locks the coordinator row, then checks current expiry and performs
one fenced update in a transaction with a local 10-second statement timeout.
Checking after the lock prevents renewal from reviving an owner that expired
while the statement waited. A cancelled statement can retry on the next
20-second tick without extending the 60-second remote ownership deadline. No
overlapping attempts are queued. A missing response reaches the local deadline
and detaches authority; a late response cannot restore it. Final release stops
both timers and drains the in-flight attempt. Idle instances issue no renewal SQL.

This adds transaction, timeout-setting and row-lock statements around each
active lease update. It does not add text checkpoints or change the idle-SQL gate. The SQL cost
comparison for text chunks excludes periodic lease renewal, so it does not measure
this active-run overhead. Saturated-pool and row-lock tests use real Postgres;
clock tests separately exercise response loss, retry and shutdown.

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--current-authority-for-retained-resources-2026-10-24"></a>

##### Current authority for retained resources (2026-10-24)

Review identified that bypassing preparation after controller storage loss also
bypassed its project authorization check. The runner now carries only the opaque
configuration ID and exact execution identity in its bounded control metadata.
The plugin adapter implements the new adoption authorization hook with its existing
project authority check before connection registration. Revoked grants, mismatched
identities, unsupported checks and a release during the check all reject adoption.
Successful authorization does not prepare, submit or stop the surviving process.
The same check is reused by the legacy preparation recovery path. This adds one
project authorization call per adoption and bounded control metadata; it does not
introduce periodic checks or text-triggered checkpoint writes.

<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--checkpoint-expiry-after-a-row-lock-wait-2026-10-24"></a>

##### Checkpoint expiry after a row-lock wait (2026-10-24)

The checkpoint writer acquires the coordinator row in a locking CTE, then samples
`clock_timestamp()` in the outer query. Sampling in the locking query itself could
use a time from before an unchanged row-lock wait and accept an expired owner.
The regression observes the writer blocked in Postgres while its lease is still
valid, holds the unchanged row past expiry, and verifies the durable barrier fails
without changing the saved checkpoint. It fails on the prior writer and passes
with the fix. Both phases remain one SQL statement and database round trip.
The repeated 8/512-chunk cost gate still measures eight checkpoint writes, seven
transactions and fourteen changed rows, with zero streaming or idle SQL.


<a name="source-doc-plans-2026-10-21-daytona-hot-upgrades--project-creation-receipt-recovery"></a>

##### Project creation receipt recovery

`create_project` stores its committed result identity in the existing
`project.created` activity receipt, scoped to company, actor, source task and
idempotency key. Recovery asks the normal authenticated project creation route
for that receipt with `X-Paperclip-Receipt-Only: true`. The route retains its
normal parsed input, fingerprint validation and access checks. It checks current
run authority again after acquiring the receipt lock. A matching receipt returns
the existing project. An absent receipt returns HTTP 204 before any project or
audit write; recovery holds the uncertain mutation. A missing key is rejected.
This adds no checkpoint table writes or recurring work during ordinary execution.

The real-Postgres/API regression loses the successful HTTP response after commit,
then uses fresh tool authorities to recover concurrently. It checks one project
and one audit receipt, input mismatch rejection, company isolation, cancellation,
and the no-receipt/no-effect path. The transport test separately checks the
receipt-only request and empty response. macOS skips the embedded-Postgres suite;
a passing transport test is not a substitute for its Linux CI result.
