# Runner design notes

- [Capability — Issue-Thread UX Contract](#source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract)
- [Live console Component Decision Record — shadcn/ui and Vercel AI Elements](#source-packages-paperclip-runner-docs-design-live-console-component-decisions)
- [Live console Interaction Map — Live Codex Protocol Web UI](#source-packages-paperclip-runner-docs-design-live-console-interaction-map)
- [Scenario chat Interaction Map — Mobile Chat with Visible Mock Activity](#source-packages-paperclip-runner-docs-design-scenario-chat-ux)
- [SDK Extraction Decision Record](#source-packages-paperclip-runner-docs-design-sdk-component-decisions)
- [Standalone Thin Paperclip Adapter Boundary](#source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter)

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract"></a>

## Capability — Issue-Thread UX Contract

来源 `packages/paperclip-runner/docs/design/capability-issue-thread-ux-contract.md`

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--capability--issue-thread-ux-contract"></a>

### Capability — Issue-Thread UX Contract

Status: **binding** for track 7G (Paperclip-style Web UI) and reviewable by tracks 7E/7K.
Source of authority: Capability plan (TASK-16897 `plan` document), Revision 3 §"Page information
architecture", §"Native issue-thread interactions", §"Live execution contract", and Revision 4
§"Final evidence eligibility". Capability vocabulary: Capability generated contract
(`generated/capability/capabilities.yaml`, `mcp-tool-map.yaml`, `eval-traceability.yaml`,
`contract-schema.json` — TASK-16939).

If a corner of this contract is underspecified, 7G comments on TASK-16940 and waits for a
revision. 7G does not diverge silently. Deviations are either fixed in the implementation or
written back into this document as an explicit revision.

---

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--0-vocabulary-normative"></a>

#### 0. Vocabulary (normative)

All UI copy and all implementation identifiers use the 7A terms. The UI never invents
capability language.

- **Dispositions** (closed enum): `control_plane_owned`, `always_agent_tool`,
  `optional_agent_tool`.
- **Always semantic operations** (thread-visible verbs): `get_task_context`,
  `report_progress`, `answer_status_question`, `finish_task`, `block_task`, `request_review`,
  `write_document` (+ revision reads), `request_human_input` (kinds `questions`,
  `confirmation`, `checkbox`, `suggest_tasks`, `item_verdicts`), `register_deliverable`.
- **Optional operation families**: discovery (`scoped_discovery`, `search_tasks`,
  `list_agents`, …), delegation/dependencies (`create_task`, `delegate_task`,
  `set_dependencies`, `create_blocked_task`), approvals (`request_approval`,
  `decide_approval`, …), cases, workspace runtime, routines, company skills, secrets, admin,
  escape hatch. Grants render exactly as 7A writes them (e.g. `rf:read_or_write`).
- **Mock-state kinds**: `operation_result`, `runtime_decision_record`, `active_task_context`.
- **Eval keys**: case `id` (e.g. `ix-confirmation-plan-01`), `group` (16 groups),
  `fixtureProfile` (e.g. `hb-baseline`), `browserEvidenceRecipe` (e.g. `hb/hb-context-01`),
  `expectedSemanticOperations`, `forbiddenOperations`.
- **Modes**: `live` (real Codex via real runnerd), `fake` (deterministic fake agent),
  `replay` (recorded canonical events). A surface never shows an unlabeled mode.

Human-readable labels (UI copy) for the dispositions are fixed: `Agent tool — always`,
`Agent tool — granted`, `Control plane`. The machine term appears in the debug panel and in
tooltips, never invented synonyms ("system tool", "built-in", etc. are forbidden).

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--1-identity-and-mode-banner-always-visible"></a>

#### 1. Identity and mode banner (always visible)

The page must answer, at all times and on every viewport, four questions: who is the agent,
what runs it, what control plane it talks to, and whether this session is live.

1. **Three identity chips**, rendered in the issue header and never hidden by scroll
   (header is sticky):
   - `Real Codex` — cyan chip, only when the active session mode is `live`. In `fake` mode the
     chip reads `Fake agent`; in `replay` it reads `Replay`.
   - `Real runnerd` — neutral chip with a live process dot (pulse while a runnerd session is
     attached; static gray when detached). Shown in `live` mode only; `fake`/`replay` show
     `In-process runner`.
   - `Mock Paperclip` — amber chip, shown in **all** modes. Tooltip: "All issue records are
     mock. No real Paperclip API is reachable."
2. **Mode is data, not styling**: the root element carries `data-session-mode="live|fake|replay"`
   and the chips render from the server-reported session record. A session artifact with
   `mode=fake` must be visually distinguishable from `live` in every screenshot (Revision 4
   evidence eligibility).
3. **Mock identifier scheme**: mock issues use a reserved prefix that cannot be confused with
   a real company (fixture default: `MCK-<n>`, e.g. `MCK-31`). The UI never renders a
   `/PAP/...`-style link to a real control plane; mock entity links navigate inside the
   explorer only.
4. **No credential surface**: no header, panel, tooltip, error, or diff may contain a token,
   key, or `Authorization` value. Redacted fields render as `••• redacted` with the redaction
   rule name from the authorization record.

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--2-page-information-architecture"></a>

#### 2. Page information architecture

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--21-desktop-reference-viewport-1440900"></a>

##### 2.1 Desktop (reference viewport 1440×900)

```
┌──────────────────────────────────────────────────────────────┬───────────────┐
│ Issue header (sticky):                                       │               │
│  MCK-31 · title · StatusBadge · PriorityIcon · assignee      │  Debug panel  │
│  [Fake agent|Real Codex] [Real runnerd] [Mock Paperclip]     │  (collapsed   │
│  run state · Scenario ▾ · Replay · Reset · Stop              │   by default; │
├──────────────────────────────────────────────────────────────┤   resizable   │
│ Thread column (centered, max-width 760px, single column):    │   320–640px)  │
│   turn groups: user message → agent activity → responses     │               │
│   comment / interaction / document / deliverable /           │               │
│   disposition cards in chronological order                   │               │
│   system notices (wakes, reconciliation) as one-line rows    │               │
├──────────────────────────────────────────────────────────────┤               │
│ Composer (pinned bottom of thread column)                    │               │
└──────────────────────────────────────────────────────────────┴───────────────┘
```

- The **thread is the primary readable surface**. Default panel state is **collapsed**; the
  user's open/width choice persists per browser (`localStorage`), and deep links may force it
  (§10). The page never leads with raw protocol events.
- Thread column measure: max-width 760px, centered in the remaining space; `text-sm` body
  scale per the Paperclip type ramp.
- Debug panel: right side, resizable 320–640px with a keyboard-operable splitter
  (`role="separator"`, `aria-valuenow`), collapse toggle in the header (`Evidence` button with
  open/closed state).
- Below 1100px viewport width the panel switches from side-by-side to an overlay sheet from
  the right (same content, same tab order), so the thread column never drops below ~600px.

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--22-mobile-reference-viewport-390844"></a>

##### 2.2 Mobile (reference viewport 390×844)

- One column. Sticky condensed header: row 1 = `MCK-31` + StatusBadge + overflow menu `⋯`
  (Scenario, Replay, Reset inside the menu; **Stop stays outside the menu** whenever a turn is
  active). Row 2 = the three identity chips, wrapping to a second line if needed — chips never
  cause horizontal page scroll.
- A **segmented control** with exactly two segments — `Thread` and `Evidence` — sits under the
  header (pattern validated in the Scenario chat mobile review; a drawer was rejected there and
  stays rejected). Thread is default. Badge on `Evidence` shows the current turn's
  authorization-denial count when nonzero.
- Composer is fixed to the bottom of the `Thread` segment, above the keyboard inset
  (`env(safe-area-inset-bottom)`).
- **No horizontal page scroll at 390px** (`document.scrollingElement.scrollWidth <=
  clientWidth` is an automated acceptance check). `pre`/code/diff blocks wrap or scroll inside
  their own container only.
- Touch targets ≥ 44×44 CSS px for every actionable element, including chip tooltips
  (tap-to-toggle on touch), accordion headers, and interaction-card controls.

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--3-thread-item-taxonomy"></a>

#### 3. Thread item taxonomy

Every thread item renders from a **mock-core record or canonical event** — the browser holds
no state authority, computes no claim/policy/parity result, and never mutates mock state
outside an interaction response (§5). Items in chronological order, grouped by turn:

| # | Item | Source | Anatomy |
|---|------|--------|---------|
| T1 | **User message** | thread record | Right-aligned bubble style is **not** used; Paperclip comment card with author "You (board user)", timestamp, markdown body. |
| T2 | **Agent response** | model output items | Comment card, author = agent identity chip (`Fake agent` / `Real Codex`), streaming state per §6. Model prose only — never confused with durable records (see T3). |
| T3 | **Durable progress comment** | `report_progress` / `answer_status_question` `operation_result` | Distinct comment card with a `Recorded to mock thread` marker (filled corner tag + tooltip naming the semantic operation). This is the visual boundary between ephemeral model text (T2) and durable mock records. |
| T4 | **Tool activity strip** | semantic call + typed result | One line per call inside the turn group: status glyph (`✓ ok`, `✕ denied`, `⏳ running`), operation id (`write_document`), one-line human summary, `›` expander. Expanded: request args (redacted per rules), typed result, and a `View in Evidence` link that opens the debug panel pre-filtered to that call. Strips are collapsed by default; a turn shows at most 3 strips + `N more…` expander (progressive disclosure). |
| T5 | **Interaction card** | `request_human_input` record | §5. Rendered at its chronological position. |
| T6 | **Document card** | `write_document` result | Document key + title, revision chain (`r3 → r4`), author, `View diff` (opens Evidence → State), and stale marker when a later revision exists. |
| T7 | **Deliverable card** | `register_deliverable` result | File/ref name, kind (attachment bytes / external ref / workspace file), size, registered-by, download affordance for attachment-backed deliverables. |
| T8 | **Dependency / delegation card** | optional-op results (`create_task`, `set_dependencies`, …) | Created mock child issues with identifiers and blocker edges (`MCK-32 blocks MCK-31`). |
| T9 | **Disposition card** | `finish_task` / `block_task` / `request_review` result | Terminal banner card: new status via StatusBadge, explanation body, named blocker owner where applicable. After a terminal disposition the composer enters `disabled` (§6). |
| T10 | **Denial notice** | typed policy denial (`operation_result` with deny) | Inline red-bordered strip variant of T4: `✕ create_task — denied: missing grant su:read_or_write`. Shows deny reason **from the authorization record verbatim**; never leaks protected state or credentials. |
| T11 | **System notice** | `runtime_decision_record` (wake, checkout, reconciliation, budget stop, session events) | One-line, muted, icon + text (e.g. `⚙ Wake: issue_blockers_resolved → turn 3 started`). Progressive disclosure into Evidence → Control plane. Never a card; system notices must read quieter than work content. |

Turn grouping: each turn renders a hairline group header `Turn N · <mode> · <n> tool calls ·
<hh:mm:ss>` binding T2/T4/T5-T10 items produced within it. Thread auto-follows the newest item
only while the user is at the bottom; a `Jump to latest` pill appears when scrolled up
(≥ 300px) or when new items arrive off-screen.

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--4-composer-contract"></a>

#### 4. Composer contract

States (mutually exclusive; `data-composer-state` attribute is the test/screenshot hook):

| State | Trigger | Visual | Controls |
|-------|---------|--------|----------|
| `ready` | session attached, no active turn, issue non-terminal | normal input, `Send` primary | Send (Cmd/Ctrl+Enter), attach disabled in Capability |
| `sending` | message posted, turn not yet streaming | input cleared, inline spinner on Send | Send disabled |
| `streaming` | active turn | input stays **editable** (steer), primary button becomes `Stop` (destructive-outline), helper text `Codex is working — send to steer, or stop the turn.` | Send = steer (queued as next user input), Stop |
| `waiting` | pending interaction card requires the user | input disabled, helper `Answer the pending request above to continue.` with an anchor link that scrolls to and focuses the pending card | none |
| `reconnecting` | transport lost | input disabled, helper `Reconnecting… your session is preserved.` | Retry now |
| `disabled` | terminal disposition, replay mode, or budget stop | input disabled with reason line (`Issue is done`, `Replay is read-only`, `Budget limit reached`) | New scenario / Reset |

Draft text survives refresh (localStorage per session id). Stop never discards the transcript;
a stopped turn's partial output stays in the thread with a `Stopped by user` marker on the
turn header.

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--5-interaction-cards-native-lifecycle"></a>

#### 5. Interaction cards (native lifecycle)

All five `request_human_input` kinds render as native cards using the typed payload's prompt,
options, labels, and validation — never as markdown asking the user to type an answer.

Kinds and their answer controls:

- `questions` (ask_user_questions): typed form — per-question control (radio/select/short
  text), one submit.
- `confirmation` (request_confirmation): target summary + Accept / Reject buttons; reject
  reason textarea when the payload requires it. **Revision-bound**: the card shows the target
  (`plan · r4`) and links the exact revision.
- `checkbox` (request_checkbox_confirmation): checkbox list with min/max enforcement,
  default-selected ids, Accept label / Reject label from payload.
- `suggest_tasks`: proposed-task list (title + description); board accepts a subset; accepted
  tasks appear as T8 cards afterwards.
- `item_verdicts` (request_item_verdicts): per-item Approve / Reject / Defer segmented
  buttons; reason required per `requireReasonOn`; supports partial submit (submitted items
  lock, remaining stay editable, card stays `pending`).

**Response authority path (normative):** the card's submit posts the typed response to the
package server; the **mock control plane stores the response before the runner receives it**,
and only then does the same Codex session resume with the typed result. The card's UI state
moves `pending → submitting → resolved` only on server acknowledgment (no optimistic
resolution). This is the *only* browser-initiated mock mutation; there is no other write path
from the page.

**State matrix (all states are required and visually distinct):**

| State | Store shape | Card treatment |
|-------|------------|----------------|
| `pending` | status `pending` | Accent left border (violet), controls enabled, `Waiting for you` chip, focus lands on first control when the card is the reason the composer is `waiting`. |
| `submitting` | in flight | Controls disabled, inline spinner. |
| `accepted` | status `accepted` | Green check chip `Accepted`, chosen values summarized inline, controls collapse to read-only summary. |
| `answered` | status `answered` | Same as accepted with `Answered` chip (questions / verdicts complete). |
| `rejected` | status `rejected` | Red chip `Changes requested`, reason quoted in the card. |
| `stale_target` | status `expired`, `result.outcome=stale_target` | Gray chip `Stale — plan moved to r5`, link to the superseding revision, controls removed, body dimmed (see revision 2). |
| `superseded_by_comment` | status `expired`, `result.outcome=superseded_by_comment` | Gray chip `Superseded by a later comment`, link to that comment. |
| `expired` | status `expired`, no outcome | Gray chip `Expired <relative time>`. |
| `withdrawn` | status `cancelled`, `result.outcome=withdrawn` | Gray chip `Withdrawn`, optional reason. |
| `issue_closed` | status `cancelled`/`expired`, `result.outcome=issue_closed` | Gray chip `Issue closed`. |

Resolved/expired cards are durable history: they stay in the thread at their chronological
position, are keyboard-reachable, and expose `View request evidence` linking the debug panel
to the related request, policy decision, mock mutation, wake, and resume events (the plan's
required debug linkage). Pending cards survive refresh and reconnect (§6) — rehydrated from
mock state, not from browser memory.

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--6-session-lifecycle-behaviors"></a>

#### 6. Session lifecycle behaviors

- **Refresh (F5)**: full restore from server state — same session, same turn ids, transcript,
  pending interaction cards, composer state, and mode chips. The session **never restarts
  because the browser reconnected**. Scroll restores to latest; a `Restored session` system
  notice (T11) is *not* emitted (silent restore) — the evidence panel's session record is the
  proof.
- **Reconnect**: on transport drop the composer enters `reconnecting`, a slim amber banner
  pins under the header (`Connection lost — retrying (attempt n)`), and streaming indicators
  freeze with a `paused` glyph. On reconnect, missed canonical events replay by ordinal (no
  duplicates, no gaps) and the banner resolves to a 3s `Reconnected` confirmation.
  `prefers-reduced-motion` replaces the banner slide with opacity.
- **Stop**: header Stop and composer Stop are the same action — bounded cancel of the active
  turn. Post-state: partial output retained + `Stopped by user` turn marker; session and
  pending interactions unaffected; composer returns to `ready`.
- **Reset**: destructive — always behind a confirm dialog (`Reset scenario? This clears the
  mock state and starts a clean session. The transcript will be lost.`; confirm button
  `Reset scenario`, destructive style; cancel is default focus). Reset re-seeds the fixture,
  rotates/clears session authority (Revision 4), and lands on a clean thread with a fresh
  `Turn 0` seeded context. Reset affects only the current browser session's scenario instance.
- **Replay**: mode `replay` re-renders a recorded run from canonical events. Composer
  `disabled` (`Replay is read-only`), identity chip row shows `Replay` + `Mock Paperclip`,
  and a top progress strip allows step/next-turn/play-all with a deterministic `?at=<ordinal>`
  deep-link parameter. Replay of a `fake` recording must still be labeled as fake-derived
  (chip `Replay · fake source`) so replay evidence can never satisfy a live criterion.
- **Stop/Reset/Replay/Scenario controls** live in the header on desktop; on mobile
  Replay/Reset/Scenario collapse into `⋯`, Stop stays exposed while a turn is active (§2.2).

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--7-side-debug-panel-evidence"></a>

#### 7. Side debug panel (Evidence)

Named **Evidence** in UI copy. Content scope: a **turn selector** at the top (`Turn N ▾`,
default = latest; `All turns` option for the state and parity sections). Below it, eight
accordion sections in this order (accordion, not tabs — >7 categories, and multiple sections
must be open simultaneously for review):

1. **Tools exposed** — the turn's visible tool list grouped `Agent tool — always`, then
   `Agent tool — granted` (each with its grant, e.g. `rf:read_or_write`), then a separated
   muted list `Control plane (not exposed to the agent)` naming `control_plane_owned`
   operations relevant to the fixture. Negative evidence is first-class: the control-plane
   list exists precisely to show what the model *cannot* call.
2. **Calls & results** — chronological semantic calls: raw Codex request → dispatched command
   → typed result/denial, with operation id, version, and redaction annotations.
3. **Authorization** — one record per decision: operation, claims considered, allow/deny +
   reason, redactions applied, resulting state change ref. Deny records use the same red
   accent as T10.
4. **Control plane** — `runtime_decision_record` stream: checkout/lock, wake scheduling,
   budget, idempotency/retry, reconciliation, session lifecycle.
5. **Runner & events** — canonical PRP events and runnerd/Codex process diagnostics (session
   id, thread id, process state, cleanup evidence).
6. **State diff** — before/after per entity class (tasks, comments, documents, interactions,
   approvals, artifacts, blockers, workspace, budget, run). Per-turn by default; `All turns`
   shows fixture-seed → current. Rendered from immutable snapshots; the browser never
   computes a diff from its own bookkeeping.
7. **Traceability** — the fixture's 7A anchors: capability rows (id + `sourceAnchor`), eval
   case id/group/`browserEvidenceRecipe`, `expectedSemanticOperations`,
   `forbiddenOperations`, `requiredCapabilityGrants`.
8. **Parity** — assertion list with verdict chips (`pass` green / `fail` red /
   `intentional gap` gray + note), summarized as `n/m` in the section header.

Cross-linking contract: every T4 strip, T10 denial, and interaction card deep-links into the
matching Evidence record (`View in Evidence`), and every Evidence record links back to its
thread anchor. Deep-link target = section + record id, e.g. `?panel=authorization&rec=<id>`.

Mobile: the same eight sections render inside the `Evidence` segment, full-width accordions,
turn selector pinned under the segmented control.

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--8-visual-language"></a>

#### 8. Visual language

Follow the Paperclip design language without importing the product `ui/` package:

- Dark theme default, OKLCH neutral grays; semantic tokens only (background/card/muted/
  accent/destructive/border/ring equivalents defined package-locally). No raw hex in
  components.
- Type ramp: page title `text-xl font-bold`; card titles `text-sm font-medium`; body
  `text-sm`; metadata `text-xs text-muted-foreground`; identifiers and operation ids
  `font-mono text-xs`.
- Status/priority renders with StatusBadge/StatusIcon-equivalent components using the
  product's status hue table (todo blue, in_progress indigo, in_review violet, done green,
  blocked red, backlog/cancelled gray).
- Radii ≤ `rounded-xl`; shadows ≤ `shadow-sm`; density = product issue page, not a marketing
  layout.
- Interaction cards use the product interaction-card anatomy (title row + prompt + controls +
  state chip) so the mock thread reads as a Paperclip issue thread (Jakob's Law is the point
  of this phase's demo).

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--9-accessibility-acceptance-blocking"></a>

#### 9. Accessibility acceptance (blocking)

7G is not acceptable until all of these pass; 7K re-verifies them clean-room:

1. **Keyboard tour** (documented, testable): Tab order = header controls → thread (each card
   is a focusable group; Enter expands) → composer → Evidence toggle → panel. The splitter is
   arrow-key resizable. Pending interaction controls are reachable without pointer; Escape
   closes the mobile `⋯` menu and the desktop overlay sheet.
2. **Focus management**: opening Evidence moves focus to its heading; resolving a card moves
   focus to the card's state chip; `waiting` composer's anchor link moves focus to the pending
   card's first control. Focus ring = 3px ring token, never suppressed.
3. **Live regions**: streaming agent text in `aria-live="polite"` chunk announcements (throttled
   ≥ 2s); turn completion, denial notices, and interaction resolution announce via a single
   polite status region; reconnect banner is `role="status"`, Stop confirmation `role="alert"`.
4. **Structure**: one `h1` (issue title), landmarks `header/main/complementary` (Evidence),
   `form` for composer; interaction cards are `section`s labeled by their prompt; tool strips
   are disclosure buttons with `aria-expanded`.
5. **Color independence**: every state chip pairs color with a glyph + text (`✓ Accepted`,
   `✕ Denied`, `⏳`); parity verdicts likewise. Contrast ≥ 4.5:1 for text, ≥ 3:1 for UI
   glyphs, verified in dark theme.
6. **Reduced motion**: `prefers-reduced-motion` disables pulse dots, banner slides, streaming
   shimmer, and smooth scrolling (instant jumps).
7. **Automated gate**: axe (or equivalent) run against every screenshot route in §10 with
   zero serious/critical violations, executed in CI alongside screenshot capture.

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--10-deterministic-screenshot-contract"></a>

#### 10. Deterministic screenshot contract

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--101-route-scheme"></a>

##### 10.1 Route scheme

- Base route: `#/issue/<fixtureProfile>` (e.g. `#/issue/hb-baseline`). Scenario/fixture ids
  come from 7A `fixtureProfile`; per-case evidence uses the 7A `browserEvidenceRecipe` path
  (`<group>/<case-id>`) as the canonical evidence id.
- Screenshot state param: `?shot=<slug>` seeds the named deterministic state below in `fake`
  mode with: fixed clock (all timestamps render from fixture time), animations/caret/pulse
  disabled, network idle, fonts loaded.
- Panel/deep-link params: `?panel=<section>[&rec=<id>]`, `?at=<ordinal>` (replay),
  `?seg=thread|evidence` (mobile segment).
- Settle signal: the root element sets `data-thread-state="settled"` when hydration, fixture
  load, and auto-scroll are complete. Capture tooling waits for it — never for timeouts.

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--102-required-matrix-12-slugs--2-viewports--24-pngs"></a>

##### 10.2 Required matrix (12 slugs × 2 viewports = 24 PNGs)

Viewports: desktop `1440×900`, mobile `390×844`. Output path:
`.paperclip-local/evidence/capability/ui/<slug>--<desktop|mobile>.png` (package-local). Every capture
also asserts `scrollWidth <= clientWidth` on the scrolling element at 390×844.

| Slug | Seeded state | Must be visible |
|------|--------------|-----------------|
| `thread-baseline` | settled 3-turn fake run on `hb-baseline` | header w/ 3 identity chips + mode; T1/T2/T3/T4 items; turn headers; composer `ready` |
| `turn-streaming` | mid-turn stream | streaming indicator, composer `streaming` w/ Stop, editable steer input |
| `interaction-question-pending` | `ix-questions-01` pending card | typed question form, `Waiting for you` chip, composer `waiting` w/ anchor helper |
| `interaction-confirmation-pending` | `ix-confirmation-plan-01` pending | revision-bound target (`plan · r4`) on card, Accept/Reject, reject-reason affordance |
| `interaction-resolved-mixed` | history incl. accepted + rejected + `stale_target` + `superseded_by_comment` | four visually distinct resolved/expired treatments per §5 |
| `denial-optional-tool` | denied `create_task` (missing `su:read_or_write`) | T10 denial strip w/ verbatim deny reason; Evidence badge increment |
| `document-revision` | `dp-plan-doc-01` after `write_document` | T6 card w/ revision chain `r3 → r4` + View diff |
| `deliverable-registered` | `ar-upload-before-done-01` | T7 deliverable card w/ kind + registered-by |
| `disposition-terminal` | `st-done-comment-01` finished | T9 terminal card, StatusBadge `done`, composer `disabled` w/ reason |
| `debug-panel-open` | baseline + `?panel=authorization` | desktop: panel open at 384px w/ 8 sections, authorization records; mobile: `Evidence` segment active |
| `reconnect-banner` | forced transport drop | amber reconnect banner, composer `reconnecting`, frozen stream glyph |
| `replay-mode` | replay of recorded fake run `?at=12` | `Replay · fake source` chip, read-only composer, progress strip |

Determinism rule: two captures of the same slug/viewport from a clean checkout must be
pixel-identical (the Scenario chat byte-identical bar). Anything time-, random-, or
locale-dependent renders from fixture data.

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--103-evidence-naming"></a>

##### 10.3 Evidence naming

Per-eval-case evidence (7F/7K scope) reuses `browserEvidenceRecipe` verbatim:
`.paperclip-local/evidence/capability/cases/<group>/<case-id>--<viewport>.png`. The §10.2 matrix is
the UI acceptance set; case evidence is additive and follows the same settle/determinism
rules.

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--11-authority-and-safety-rules-ui-side-restatement"></a>

#### 11. Authority and safety rules (UI-side restatement)

- The browser renders mock-core records, snapshots, and canonical events. It computes no
  claim, policy, diff, or parity result client-side. UI-side state math is a defect.
- The only browser-initiated mock mutation is an interaction response (§5). Composer messages
  go to the runner session, not to mock state.
- No provider, runner, or control-plane credential ever reaches the browser; redactions render
  by rule name. Real Paperclip URLs/API paths never appear.
- Policy and state authority live in the package server + mock `ControlPlanePort`; refresh
  and reconnect re-derive everything from them.

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--12-7g-handoff-checklist"></a>

#### 12. 7G handoff checklist

Implementation acceptance (UXDesigner review) requires:

1. All §3 item types and all §5 interaction states implemented and reachable via fixtures.
2. All §4 composer states with `data-composer-state` hooks.
3. §6 behaviors demonstrated: refresh restore, reconnect replay, stop, reset confirm, replay
   read-only.
4. §7 Evidence panel with all eight sections, turn selector, and bidirectional deep links.
5. §10 matrix: 24 deterministic PNGs recorded at the named routes, byte-stable across two
   clean runs, plus the 390px no-horizontal-scroll assertion per capture.
6. §9 accessibility gate green (axe + documented keyboard tour).
7. Screenshot review posted to the 7G issue for UXDesigner acceptance before 7G closes.

Questions or gaps → comment on TASK-16940.

---

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--revisions"></a>

#### Revisions

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--revision-2--expired-family-dimming-2026-08-10-written-back-by-7g"></a>

##### Revision 2 — expired-family dimming (2026-08-10, written back by 7G)

Revision 1 specified a literal 60% opacity on the body of `stale_target` and the
other expired-family cards (§5). Measured against the card surface in the dark
theme, that renders the card's text at ~3.16:1, which fails §9.5's 4.5:1 bar and
the blocking axe gate in §9.7 — the two rules cannot both hold.

§9 wins because it is the blocking gate. "Dimmed" is now specified as a
**recessed treatment**: the card drops to the sunken surface token and its
secondary text drops to the muted-foreground token, both of which clear 4.5:1.
The gray state chip, removed controls, and neutral left border are unchanged, so
the card still reads as history at a glance.

Implemented in `devtools/issue-thread/src/issue-thread.css` and covered by the
axe gate on the `interaction-resolved-mixed` slug at both viewports.

<a name="source-packages-paperclip-runner-docs-design-capability-issue-thread-ux-contract--revision-3--interaction-resolved-mixed-capture-framing-2026-08-10-written-by-the-contract-owner-during-the-7g-gate"></a>

##### Revision 3 — `interaction-resolved-mixed` capture framing (2026-08-10, written by the contract owner during the 7G gate)

Revision 1's §10.2 row required four resolved/expired card treatments visible
in the `interaction-resolved-mixed` frame. Two of this contract's own rules
make that impossible in one capture: §10.1's settle signal ends with
auto-scroll to the latest thread item, and the §5/§8 card anatomy makes four
resolved cards ~1100px tall — taller than either viewport. The seeded history
(answered + accepted + rejected + `stale_target` + `superseded_by_comment`)
cannot fit one auto-scrolled frame.

The row now reads: the seeded state must contain **all five** treatments
(answered, accepted, rejected, `stale_target`, `superseded_by_comment`), the
frame shows the latest-scrolled portion with the expired-family chips
(`Stale …`, `Superseded …`) fully visible, and the visual distinctness of all
five treatments is asserted by the browser suite plus a scrolled review pass
at the gate. Splitting the slug into two frames was rejected because the
24-PNG matrix count is referenced by the 7F/7K evidence and the §9.7 axe gate.

---

<a name="source-packages-paperclip-runner-docs-design-live-console-component-decisions"></a>

## Live console Component Decision Record — shadcn/ui and Vercel AI Elements

来源 `packages/paperclip-runner/docs/design/live-console-component-decisions.md`

<a name="source-packages-paperclip-runner-docs-design-live-console-component-decisions--live-console-component-decision-record--shadcnui-and-vercel-ai-elements"></a>

### Live console Component Decision Record — shadcn/ui and Vercel AI Elements

Status: **approved** (UX gate TASK-16832, 2026-08-08). Sources checked
2026-08-08 against the live shadcn/ui and AI Elements documentation; this
supersedes and extends the
[2026-08-07 compatibility note](../research/2026-08-07-ui-library-compatibility.md)
for the authorized Live console browser surface.

<a name="source-packages-paperclip-runner-docs-design-live-console-component-decisions--1-ground-rules-binding-on-the-implementation"></a>

#### 1. Ground rules (binding on the implementation)

1. **Protocol authority.** The package's canonical PRP events and
   `SessionSnapshot` reducer state are the only data contract. Third-party
   chat message types, AI SDK `UIMessage`/message-part types, and
   component-local state machines must not become inputs to, or shadows of,
   the runner protocol. Adapted components accept props typed against
   `src/reducer/session-reducer.ts` / `src/contracts/*` shapes only.
2. **Source adaptation, not dependency adoption.** Components are copied into
   `devtools/browser/src/components/` and rewritten in the established local
   idiom: plain function components, `data-slot` attributes, semantic `ui-*`
   class names, all visual values from the token layer in `src/styles.css`.
   No Tailwind, no `class-variance-authority`, no `radix-ui` runtime, no
   `cn()` utility chain, no AI SDK. (Precedent: `components/ui/button.tsx`
   already follows this idiom from the earlier phases.)
3. **Dependency budget: zero new runtime dependencies** for the demo app
   beyond the existing `react`/`react-dom`. Every candidate below that would
   pull a runtime dep (radix primitives, `cmdk`, `streamdown`, `shiki`,
   `use-stick-to-bottom`, `nanoid`, `zod`) is either rebuilt on native
   platform primitives (`<dialog>`, `<details>`, ARIA patterns) or rejected.
   Rationale: Live console is a proof under `packages/paperclip-runner/` that
   SDK will freeze into an SDK — every dependency added here becomes an
   SDK liability decision later.
4. **Accessibility parity or better.** Where we rebuild a radix-backed
   pattern on native primitives, the keyboard/SR contract in interaction map
   §10 is the acceptance bar; "the library would have done it" is not
   available as an excuse once we adapt source.
5. **Token gaps are system changes.** Live console needs a few new tokens (see
   §5). Add them to `src/styles.css` `:root` in one commit with this record —
   never inline values in component files.

<a name="source-packages-paperclip-runner-docs-design-live-console-component-decisions--2-existing-package-local-primitives--reuse"></a>

#### 2. Existing package-local primitives — REUSE

| Component | Decision | Notes |
|---|---|---|
| `ui/button.tsx` | Reuse | Add `ui-button--danger` and `ui-button--ghost` class variants (CSS only) for Stop / Cancel actions. |
| `ui/badge.tsx` | Reuse | Status badges for turn/request/connection states. |
| `ui/card.tsx` | Reuse | Base for request cards, manifest rows, inspector panels. |
| `ui/textarea.tsx` | Reuse | Composer input (wrapped with auto-grow behavior). |

<a name="source-packages-paperclip-runner-docs-design-live-console-component-decisions--3-vercel-ai-elements--decisions-per-primitive"></a>

#### 3. Vercel AI Elements — decisions per primitive

AI Elements is a shadcn-registry distribution targeting React 19 + Tailwind 4
with Next.js + AI SDK prerequisites (docs, checked 2026-08-08). The turnkey
stack does not fit this standalone Vite package (already established in the
2026-08-07 note). We adapt **shapes and interaction patterns from source**,
re-typed to reducer snapshots and restyled to tokens.

**ADAPT (5):**

| Primitive | Adapted as | What we keep | What we change |
|---|---|---|---|
| `Conversation` | `ui/conversation.tsx` | stick-to-bottom semantics, "jump to latest" affordance, `role="log"` | drop `use-stick-to-bottom` dep — implement with a scroll listener + `scrollTo`; wire unseen-count from reducer timeline length |
| `Message` | `ui/message.tsx` | role-based alignment/grouping anatomy, avatar-less compact variant | props become `SessionItemSnapshot`; roles extended with `reasoning`/`tool`/`system`; no AI SDK message parts |
| `PromptInput` | `ui/composer.tsx` | textarea + action-row anatomy, submit-on-Enter, status-driven submit button | add Send/Steer/Stop tri-state from interaction map §1–§3; no attachments, no model picker, no AI SDK `sendMessage` |
| `Reasoning` | `ui/reasoning-item.tsx` | collapsible streaming reasoning with auto-open-while-streaming, duration caption | rebuild on `<details>`/summary with ARIA disclosure; content = plain streamed text (no markdown dep) |
| `Tool` | `ui/tool-item.tsx` | collapsible tool block: header (name + status badge) / input / output sections | status enum mapped from canonical item/turn events, not AI SDK `ToolUIPart` states; payloads render in `<pre>` |

**REJECT (with reasons; revisit in SDK where noted):**

| Primitive | Reason |
|---|---|
| `Response` (streamed markdown) | pulls `streamdown`/markdown pipeline; tracer renders exact text — markdown prettification can hide protocol truth. SDK candidate for the SDK console. |
| `CodeBlock` | needs `shiki` highlighting dep; `<pre>` + mono token suffices for a tracer. SDK candidate. |
| `Actions` (retry/like/copy row) | retry/regenerate/vote have no protocol backing; copy-to-clipboard is implemented locally in the inspector. |
| `Branch` | message branching does not exist in the PRP session model. |
| `Sources` / `InlineCitation` | no citation events in the protocol. |
| `Task` | overlapping with adapted `Tool`; subagent lineage uses the tree (map §6), not a task widget. |
| `ChainOfThought` | duplicate of `Reasoning` at higher visual weight. |
| `Context` (token/cost meter) | usage belongs in the inspector Session tab as plain data; a persistent meter overweights cost in a tracer. SDK candidate. |
| `Artifact`, `WebPreview`, `Image`, `Attachments`, `OpenIn`, `Suggestion`, `Queue` | no protocol counterpart in Live console; adopting them would invent affordances the runner cannot honor (fabricated-controls rule). |
| `Loader`/`Shimmer` | trivially replaced by a token-compliant CSS pulse honoring `prefers-reduced-motion`. |

<a name="source-packages-paperclip-runner-docs-design-live-console-component-decisions--4-shadcnui--decisions-per-primitive"></a>

#### 4. shadcn/ui — decisions per primitive

**ADAPT (6):**

| Primitive | Adapted as | Implementation note |
|---|---|---|
| `Tabs` | `ui/tabs.tsx` | inspector tabs + mobile segments; WAI-ARIA tabs pattern, roving tabindex, no radix |
| `DropdownMenu` (menu-button subset) | `ui/menu.tsx` | Goal menu (§5) — five fixed items; menu-button ARIA pattern; no radix portal |
| `Dialog` | `ui/dialog.tsx` | native `<dialog>` element (`showModal()` gives focus trap + `Escape` for free); used by Set goal… and reset confirm |
| `Tooltip` | `ui/tooltip.tsx` | hover/focus tooltip for diagnostics; content mirrored to `aria-describedby` per map A5 (tooltip is never the only channel) |
| `Alert` | `ui/banner.tsx` | reconnect / pending-request / replay banners; tone variants from status tokens |
| `Separator`, `Kbd` | folded into `styles.css` | pure CSS (`ui-separator`, `ui-kbd`) — no component file needed |

**REJECT:**

| Primitive | Reason |
|---|---|
| `Command` (cmdk palette) | the goal surface has five fixed verbs — a searchable palette adds a dep and search UI for nothing (Hick's law works in our favor with a plain menu). Revisit only if goal/command vocabulary grows in SDK+. |
| `ScrollArea` | custom scrollbars are cosmetic; native scrolling is more accessible and free. |
| `Accordion`/`Collapsible` | native `<details>` covers reasoning/tool/observation disclosures. |
| `Sheet`/`Drawer`, `Popover`, `Select`, `Switch`, `Progress`, `Skeleton`, `Toast`/`Sonner` | no Live console surface needs them; toasts specifically are rejected because failures must live in the transcript record, not ephemeral notifications (map §1.5). |
| `Table` | inspector uses definition lists / simple grids; sortable tables are not needed. |
| `Sidebar` | the existing app-shell layout already provides rails; adopting the shadcn sidebar would restructure the proven shell. |

<a name="source-packages-paperclip-runner-docs-design-live-console-component-decisions--5-token-additions-system-change-one-commit"></a>

#### 5. Token additions (system change, one commit)

Add to `:root` in `devtools/browser/src/styles.css`:

- `--accent: #2f5fa8` / `--accent-surface: #e9f0fa` — pending/streaming/info
  states (currently only success/warning/danger exist; pending ≠ warning).
- `--surface-raised: #fcfcfa` — inspector rows and collapsed-card summaries.
- `--motion-medium: 200ms` — banner/dialog enter (fast is too abrupt for
  modal context changes); both motion tokens gated by
  `prefers-reduced-motion`.
- `--z-banner: 10`, `--z-dialog: 20` — stacking discipline for the new
  layered surfaces.

Contrast pairs must pass map §10-V1; verify `--accent` on `--accent-surface`
≥ 4.5:1 before merge (measured 5.1:1 at the values above).

<a name="source-packages-paperclip-runner-docs-design-live-console-component-decisions--6-what-the-implementer-must-not-do"></a>

#### 6. What the implementer must NOT do

- Do not `npx shadcn add` or use the AI Elements CLI/registry into this
  package (they scaffold Tailwind/radix/AI SDK). Copy source manually,
  then rewrite per §1.2.
- Do not import from `ai`, `@ai-sdk/*`, `zod`, `radix-ui`, `cmdk`,
  `streamdown`, or `shiki` anywhere under `devtools/browser/`.
- Do not add a second event model, message store, or client-side session
  cache that could diverge from the reducer (map §7.2).
- Do not restyle existing Replay–3 surfaces beyond shared-token additions;
  their screenshots are frozen QA evidence.

<a name="source-packages-paperclip-runner-docs-design-live-console-component-decisions--7-evidence-checklist-for-this-record"></a>

#### 7. Evidence checklist for this record

- [x] Live docs re-checked 2026-08-08 (shadcn/ui Vite path; AI Elements
      prerequisites: Node 18+, Next.js + AI SDK project, React 19,
      Tailwind 4, shadcn/ui auto-install; registry install paths).
- [x] Existing package idiom confirmed (`ui/button.tsx` et al. — plain CSS
      classes on tokens, React 19, no Tailwind).
- [x] Interaction map cross-references: every ADAPT row maps to a surface in
      the [interaction map](#source-packages-paperclip-runner-docs-design-live-console-interaction-map); every surface has a
      component owner.

---

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map"></a>

## Live console Interaction Map — Live Codex Protocol Web UI

来源 `packages/paperclip-runner/docs/design/live-console-interaction-map.md`

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map--live-console-interaction-map--live-codex-protocol-web-ui"></a>

### Live console Interaction Map — Live Codex Protocol Web UI

Status: **approved for implementation** (UX gate TASK-16832, 2026-08-08).
Owner: UXDesigner. Implementer: browser tracer owner (TASK-16834).
Companion record: [component decisions](#source-packages-paperclip-runner-docs-design-live-console-component-decisions).
This map is the interaction contract for the Live console required by
spec §29.1. It binds every surface to canonical Paperclip Runner Protocol (PRP)
events and reducer state only. No surface may derive state from third-party
component message types, and no surface may show a control the upstream
capability set does not support.

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map--0-shell-and-information-architecture"></a>

#### 0. Shell and information architecture

Extend the existing devtools browser app (`devtools/browser/`) with a new
**Live console** mode next to the existing Replay–3 modes. Do not build a
second app shell. Reuse the existing token layer in `src/styles.css` and the
existing `ui-*` primitives.

Layout (desktop ≥ 64rem):

- **Left rail (fixed, ~17rem):** demo-chat manifest list, session/connection
  status block, goal banner, parent/child lineage tree.
- **Center column (fluid, max ~48rem):** chat transcript + composer. This is
  the primary surface; it gets the widest column and the strongest visual
  hierarchy.
- **Right rail (collapsible, ~24rem):** protocol inspector. Closed by default
  on first load; its toggle lives in the header. State persists per session in
  `localStorage` (UI preference only — never protocol state).

Layout (mobile < 64rem): single column. Transcript + composer first; manifest
picker, goal banner, lineage, and inspector become stacked collapsible sections
behind a segmented control (`Chat · Session · Inspector`). Composer stays
docked to the bottom of the viewport in the Chat segment.

Density: this is a diagnostic console — lean dense (Doherty: prioritize
feedback latency over decoration). All spacing from the existing scale.

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map--1-transcript-and-composer"></a>

#### 1. Transcript and composer

**Source of truth:** the reducer timeline (`SessionSnapshot.timeline` /
`SessionItemSnapshot`), fed by `item.started` / `item.delta` /
`item.completed` / `item.failed` and turn lifecycle events.

Transcript rules:

1. Items render in reducer order. Never reorder client-side; the reducer's
   sequence is authoritative (protocol authority rule).
2. Item roles: `user`, `assistant`, `reasoning`, `tool`, `system/diagnostic`.
   User items align right with a filled surface; everything else aligns left
   full-width. Reasoning and tool items render collapsed by default with a
   one-line summary (Progressive Disclosure); assistant text renders expanded.
3. Streaming: an in-flight item (`item.started` + deltas, no terminal event)
   shows a streaming affordance (pulsing cursor block, `--motion-fast`
   respecting `prefers-reduced-motion`). Text appends without layout jumps.
4. Auto-follow: transcript sticks to bottom while the user is at bottom. Any
   upward scroll disengages following and shows a **"Jump to latest"** pill
   (fixed above the composer) with unseen-item count. Clicking or pressing
   `End` re-engages. Never yank scroll position while disengaged.
5. Failed items (`item.failed`) render in place with a danger surface and the
   exact diagnostic string — no toast-only errors; failures are part of the
   record (Visibility of System Status).
6. Empty state: before any session, the transcript shows the manifest picker
   inline ("Pick a demo chat or start a blank session") — not a bare void.

Composer states (one state machine, one visible primary action):

| State | Trigger | Primary action | Notes |
|---|---|---|---|
| `idle` | no active turn | **Send** (`turn.submitted`) | textarea enabled |
| `submitting` | send clicked, no `turn.accepted` yet | disabled, spinner in button | keep text visible |
| `active-turn` | `turn.started` for my turn | **Steer** (see §2) + **Stop** icon-button | composer relabels; input stays enabled for steering |
| `interrupting` | stop clicked | both disabled, "Stopping…" | see §3 |
| `disconnected` | transport lost | disabled + reconnect banner | see §7 |
| `terminal` | `session.closed`/`session.failed` | disabled + replay affordance | see §7 |

Composer behavior: `Enter` submits, `Shift+Enter` inserts newline. Textarea
auto-grows to 8 lines, then scrolls. The active state is announced via a
visually-hidden `aria-live="polite"` status line ("Turn running", "Steering
sent", "Turn stopped").

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map--2-steering-acknowledgement-and-stale-turn-rejection"></a>

#### 2. Steering: acknowledgement and stale-turn rejection

While a turn is active the composer's primary action is **Steer** and sends
`turn/steer` with `expectedTurnId` bound at submit time.

1. **Optimistic pending, explicit ack.** On send, append a local "steering"
   chip to the transcript in a `pending` visual state (muted, spinner).
   Promote it to `acknowledged` (solid, check) only on driver acknowledgement.
   Never silently merge steering text into the user-message stream before ack.
2. **Stale-turn rejection is a first-class outcome, not an error toast.** If
   the turn completed/failed/was interrupted between typing and send, the
   driver rejects on `expectedTurnId` mismatch. The chip flips to `rejected —
   turn already ended`, with the composed text preserved in an inline
   **"Send as new message"** action (Forgiveness: one keystroke recovers the
   intent; never discard typed input).
3. The pending chip must resolve to exactly one of `acknowledged`, `rejected
   (stale turn)`, or `failed (diagnostic)` — no indefinite pending. If the
   transport drops mid-steer, resolve to `failed` with the reconnect banner.
4. `aria-live="polite"` announces ack/rejection with the same copy as the
   visual chip.

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map--3-interruption-three-races-no-session-replacement"></a>

#### 3. Interruption: three races, no session replacement

Stop is a distinct destructive-adjacent action: icon button with `Stop`
label, danger-tinted only while `active`, never adjacent enough to Send to
misclick (Fitts: minimum 2.75rem target, `--space-3` gap).

Race matrix (all three must be visually distinguishable — spec test contract):

| Race | UI before | UI after |
|---|---|---|
| interrupt **before start** (`turn.submitted`, no `turn.started`) | composer `submitting` | pending turn card resolves to `turn.cancelled` state: "Cancelled before start" |
| interrupt **during generation** | streaming assistant item | stream stops in place; item keeps partial text with an "interrupted" divider; `turn.interrupted` badge on the turn group |
| interrupt **during tool** | tool item running | tool item resolves to interrupted state with its last known status; no fabricated tool result |

Rules:

1. Stop → `interrupting` state ("Stopping…", both actions disabled) until the
   terminal turn event arrives. If the driver reports interrupt unsupported,
   show the exact diagnostic and re-enable — never kill or replace the session
   (spec: "without silently replacing the session").
2. Partial output is preserved and labeled; never blank an interrupted item
   (the partial record is the point of a tracer).
3. After `turn.interrupted`, composer returns to `idle` — resume is just a new
   send. The turn group shows its terminal badge permanently.

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map--4-runtime-request-cards-command--file-change--permission--tool--user-input"></a>

#### 4. Runtime request cards (command / file-change / permission / tool / user-input)

**Source of truth:** `runtime_request.created` / `.resolved` / `.expired` /
`.cancelled` plus `SessionRequestSnapshot` (`requestId`, `requestKind`,
`type`, `status`, `prompt`). Action availability comes from the upstream
request contract per request — the card renders only the actions the request
offers (never invent "approve for session" if the request does not offer it).

Placement: inline in the transcript at timeline position, plus a compact
"pending requests" counter chip in the session status block that scrolls to
the oldest pending card. A pending blocking request also pins a slim banner
above the composer ("1 request waiting — Review") because the turn cannot
proceed (Zeigarnik: make the open loop visible where the user is looking).

Card anatomy (one component, five kinds):

- Kind icon + kind label (`Command`, `File change`, `Permission`, `Tool`,
  `Input`) + requestId (mono, truncated, full value in tooltip/inspector).
- Prompt/body: exact upstream prompt text. Command and file-change payloads
  render in a mono block (command line, file diff summary) — never paraphrase.
- Action row, in this order when offered: **Approve** (primary),
  **Approve for session** (secondary, only when upstream offers it),
  **Reject** (quiet danger), **Cancel** (ghost, only when upstream allows
  requester-side cancel). User-input kind renders a text field + **Submit**
  instead of approve/reject.
- Resolution states: `pending` (accent left-border), `resolved — <outcome>`
  (success surface, chosen action named, actor + time), `expired` (muted,
  "expired before response"), `cancelled` (muted). Resolved cards collapse to
  a single summary line, expandable (transcript stays scannable).

Rules:

1. **Single-response guarantee in the UI:** on first click, disable the whole
   action row and show a resolving spinner; the card resolves only on the
   `runtime_request.resolved` event, not optimistically. A late duplicate
   click therefore cannot double-respond (mirrors the driver's no-double-
   response contract).
2. A request resolved elsewhere (driver timeout, upstream cancel) must update
   the card in place with the true outcome.
3. Keyboard: cards are focusable list items; action row is reachable by `Tab`;
   see §10 for the full contract.

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map--5-goal-capability-states-set--view--pause--resume--clear"></a>

#### 5. Goal capability states (set / view / pause / resume / clear)

**Source of truth:** capability negotiation from the app-server (per spec
§29.1.5), surfaced through the driver's capability snapshot. Goal state
changes arrive as canonical events; the banner derives from reducer state.

Surfaces:

- **Durable goal banner** in the left rail (and Session segment on mobile):
  shows active goal text, state (`active`/`paused`), and last transition time.
  Hidden entirely when no goal has ever been set this session; shows a quiet
  "No goal set" row once goal capability is confirmed supported.
- **Goal menu** (not a fuzzy palette — five fixed operations, Hick's law):
  a menu button `Goal ▾` in the session status block opening a menu with
  `Set goal…`, `View`, `Pause`, `Resume`, `Clear`. `Set goal…` opens a small
  dialog with one textarea. `View` focuses/expands the banner. Operations
  invalid in the current goal state (e.g. `Resume` while active) are disabled
  with the reason in a tooltip and `aria-disabled` + description.

Capability gating (spec-critical):

1. If the installed app-server does not advertise goal support, the whole menu
   renders disabled with the **exact diagnostic** from capability negotiation
   (e.g. `Goal operations unsupported: app-server 0.132.0 does not advertise
   goals capability`) — copied verbatim into tooltip and inspector. Never hide
   the control silently (discoverability of the gap is a deliverable) and
   never fabricate a client-side goal.
2. Partial support (some verbs missing) disables only the missing verbs, same
   exact-diagnostic rule per verb.
3. Every goal mutation is also a transcript/system event ("Goal paused") so
   replay shows the same history.

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map--6-parentchild-lineage-and-subagent-activity"></a>

#### 6. Parent/child lineage and subagent activity

**Source of truth:** upstream thread identities (parent/child thread lineage
from the driver; `normalizedSessionId` / thread ids). No client-side
inference.

- Left-rail **lineage tree**: root session plus child threads, each row =
  name/id (mono, truncated) + live state dot (`starting`, `running`,
  `terminal-ok`, `terminal-failed`) + last-activity relative time. The row for
  the currently viewed thread is marked with `aria-current="true"`.
- Selecting a child switches the center transcript to that child's timeline
  (read-only if the driver does not support steering children). Breadcrumb at
  the transcript top: `root ▸ child-a` for orientation (Jakob: matches file
  tree/thread conventions).
- **Unsupported child steering renders as an explicit disabled composer** with
  the exact diagnostic ("Direct steering of child threads is not supported by
  this app-server"), not an absent composer and not an emulated one (spec:
  "shown as unsupported rather than emulated").
- Child terminal states persist in the tree (terminal dot + badge); activity
  is history, not just presence.

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map--7-reconnect-refresh-resume-replay"></a>

#### 7. Reconnect, refresh, resume, replay

**Source of truth:** transport status + `session.resuming` / `session.resumed`
/ `session.reconciled` / `runner.reconnected` events and reducer cursor state.

1. **Connection status** lives in the session status block: `connected`,
   `reconnecting (attempt n)`, `disconnected`, with the socket/cursor detail
   in the inspector. State changes announce via `aria-live="polite"`.
2. **Transport drop:** banner above composer ("Connection lost — reconnecting…
   / Retry now"). Composer disabled while disconnected (§1). On resume, the
   reducer replays from the durable cursor; the transcript must end
   byte-identical to a never-disconnected session (live/replay parity is a
   test contract, and the UI must not maintain shadow state that could
   diverge).
3. **Page refresh:** reload restores the same normalized session and renders
   the full replayed transcript, then continues live. A subtle divider marks
   "replayed to here" for diagnostic honesty; it disappears on the next live
   event group.
4. **Replay mode:** a terminal session offers **Replay** (from the manifest
   list or terminal banner): re-runs the recorded canonical events through the
   reducer with a stepper (play/pause, step, position slider). Replay is
   visually distinguished by an eyebrow badge `REPLAY` in the header — never
   let replay be mistakable for live (trust).
5. Never offer "start new session" as the recovery path for a drop — resume
   the exact session (Codex rule: never replace a lost session).

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map--8-protocol-inspector"></a>

#### 8. Protocol inspector

**Source of truth:** the raw upstream method/event names and the canonical
event stream, side by side. The inspector is the debugging surface; the
transcript stays clean (Tesler: complexity lives here, deliberately).

Right-rail panel with four tabs:

- **Events:** virtualized list, one row per canonical event — `seq`,
  `eventType`, turn/item id (mono). Row expands to the full canonical payload
  and, when present, the raw upstream method/notification that produced it
  (`debug` channel). Filter box (plain substring) + eventType facet chips.
  Clicking a transcript item highlights its events and vice versa
  (Uniform Connectedness across panels).
- **Requests:** pending + resolved runtime requests with full lifecycle
  timestamps; row links to the transcript card.
- **Capabilities:** negotiated capability/version table (steer, interrupt,
  goals, child threads, usage…), each row `supported / unsupported —
  <exact diagnostic>`. This is the authoritative view backing every disabled
  control in §5/§6.
- **Session:** identities (runId, normalizedSessionId, thread ids,
  sourceInstanceId), sequence/cursor state, gap detection status, usage
  counters, connection history.

Rules: monospace for identifiers and payloads; copy-to-clipboard per row;
**redaction is upstream's job but the inspector must render redaction markers
verbatim and never attempt client-side un-redaction or pretty-printing that
could reconstruct secrets**. No credential ever reaches the browser (spec
security rule), so the inspector renders only what the demo server sends.

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map--9-demo-chat-manifests"></a>

#### 9. Demo-chat manifests

**Source of truth:** deterministic manifest files shipped with the package
(one per spec scenario: completion, steering, interruption/resume, approvals,
user input, subagents, goals, reconnect, replay).

- Manifest list in the left rail: name, one-line purpose, scenario badges,
  and an **expected observations** disclosure listing exactly what the runner
  should show (from the manifest, not hand-written in the UI).
- Running a manifest pins a compact **observation checklist** panel the user
  can tick off manually (recognition over recall — the human checkpoint
  script is embedded in the UI, not in a separate doc).
- **Reset control** per manifest and a global "Reset demo state": resets
  demo-server state and clears the local session, with a confirm dialog
  naming exactly what is destroyed ("Discards the current live session
  transcript. Recorded evidence files are not touched.").
- Manifests must be runnable in any order; the list shows last-run outcome
  per manifest (`passed observations`, `not run`, `interrupted`).

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map--10-keyboard-and-accessibility-acceptance-criteria"></a>

#### 10. Keyboard and accessibility acceptance criteria

These are the testable ACs for the component/keyboard/a11y checks required by
the spec evidence list. Implementation must satisfy every row; QA verifies
each with keyboard-only and screen-reader passes.

**Keyboard**

- K1. Every interactive control is reachable and operable with `Tab`/
  `Shift+Tab`/`Enter`/`Space` alone; no keyboard trap anywhere, including
  dialogs and the inspector.
- K2. Composer: `Enter` sends (or steers when a turn is active),
  `Shift+Enter` newline. `Escape` while a turn is active moves focus to the
  Stop button (it must never interrupt directly — destructive actions require
  explicit activation).
- K3. Request cards: card list is an `role="list"`; each card's actions are
  reachable in visual order; the oldest pending card is focusable via the
  pending-requests banner (`Enter` on banner focuses it).
- K4. Goal menu: standard menu-button pattern (`Enter`/`Space`/`ArrowDown`
  opens, arrows navigate, `Escape` closes, focus returns to trigger).
- K5. Lineage tree: `role="tree"` arrow-key navigation; `Enter` selects a
  thread; selection is announced.
- K6. Transcript: `End` jumps to latest and re-engages follow; `Home` jumps
  to first item; transcript region is a labeled `role="log"` landmark.
- K7. Inspector tabs: standard tabs pattern (arrow keys switch, `Tab` enters
  panel); event rows expand/collapse with `Enter`.
- K8. Replay stepper: `Space` play/pause, `ArrowLeft`/`ArrowRight` step,
  slider operable by arrows with value announced.
- K9. Visible focus indicator (`--ring`, ≥2px, ≥3:1 contrast against both
  adjacent colors) on every focusable element; focus order matches visual
  order.

**Screen reader / semantics**

- A1. Transcript is `role="log"` with `aria-live="polite"`; streaming deltas
  do **not** announce per-token — announce on item completion and on state
  transitions only (avoid SR flooding).
- A2. Turn/steer/interrupt/connection/goal state changes each produce exactly
  one polite announcement with the same copy as the visible state.
- A3. A pending blocking request announces assertively once
  (`aria-live="assertive"` on the banner), then stays quiet.
- A4. Every state conveyed by color (status dots, card borders, badges) has a
  text or icon equivalent (WCAG 1.4.1 color-independence).
- A5. Disabled capability controls expose the exact diagnostic via
  `aria-describedby`, not only a hover tooltip.
- A6. Dialogs (`Set goal…`, reset confirm) are proper modal dialogs: labeled,
  focus moved in, trapped, restored on close.
- A7. All identifiers/payload blocks are in `<code>`/`<pre>` semantics; copy
  buttons are labeled with what they copy ("Copy event 42 payload").

**Visual/WCAG**

- V1. Text contrast ≥ 4.5:1 (normal) / 3:1 (large); non-text UI ≥ 3:1 —
  verify the token pairs used by new surfaces (notably `--muted-foreground`
  on `--muted` and status-on-surface pairs).
- V2. Pointer targets ≥ 2.75rem (44px) on mobile breakpoints; Stop and Send
  separated by ≥ `--space-3`.
- V3. `prefers-reduced-motion` disables streaming pulse, auto-scroll
  smoothing, and skeleton shimmer (fall back to instant updates + static
  placeholders).
- V4. Layout holds at 320px width and 200% zoom without horizontal scroll of
  the transcript (WCAG 1.4.10 reflow); the inspector may scroll internally.
- V5. Both viewports in evidence: 1440×900 and 390×844 screenshots for every
  major state (QA gate).

<a name="source-packages-paperclip-runner-docs-design-live-console-interaction-map--11-ux-acceptance-criteria-for-the-implementation-handoff"></a>

#### 11. UX acceptance criteria for the implementation handoff

1. All surfaces derive from canonical events/reducer snapshots; grep-level
   check: no import from any AI SDK, and adapted component files contain no
   third-party message-type imports (see decision record).
2. Every state named in §1–§9 is reachable via the demo manifests, and each
   has a distinct, labeled visual state (no two states share identical UI).
3. All K/A/V criteria in §10 pass keyboard-only and screen-reader passes.
4. Unsupported capabilities render exact diagnostics (§5, §6, §8-Capabilities)
   — zero fabricated controls, zero silently hidden controls.
5. Token compliance: no raw color/spacing/radius/type values in new component
   files; everything through `src/styles.css` custom properties (extend the
   token set via PR if a needed token is missing — see decision record §5).
6. Screenshots at both evidence viewports for: idle+empty, streaming turn,
   steering ack + stale rejection, all three interrupt races, each request
   kind (pending/resolved/expired), goal supported+unsupported, lineage with
   an active child, reconnect banner + replayed divider, replay mode,
   inspector (Events + Capabilities tabs), and one full mobile pass.

---

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux"></a>

## Scenario chat Interaction Map — Mobile Chat with Visible Mock Activity

来源 `packages/paperclip-runner/docs/design/scenario-chat-ux.md`

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--scenario-chat-interaction-map--mobile-chat-with-visible-mock-activity"></a>

### Scenario chat Interaction Map — Mobile Chat with Visible Mock Activity

Status: **approved UX contract**, implemented in TASK-16916 (2026-08-09).
Deviations taken during implementation are recorded in §11a; the §11 matrix is
kept as an acceptance contract; the recorded screenshot campaign is deferred.
Owner: UXDesigner. Implementer: 7I implementation (TASK-16916), consuming the
existing 7C mock adapter, 7D semantic catalog, and 7F explorer components.
Companion records: [Capability interaction map](capability-scenario-explorer-ux.md)
(the 7F contract — everything not overridden here is inherited verbatim),
[Live console interaction map](#source-packages-paperclip-runner-docs-design-live-console-interaction-map) (chat console
baseline), [SDK component decisions](#source-packages-paperclip-runner-docs-design-sdk-component-decisions).
(annotated desktop + mobile renders in `.paperclip-local/evidence/capability/`,
`scenario-chat-*` slugs).

Scenario chat adds a **Codex-style interactive chat** over the same package-local
Capability runner and mock `ControlPlanePort`. The board opens a scenario, chats
with the agent, and — this is the point of the phase — **sees the mock
Paperclip activity for every turn** instead of having it hidden behind chat.
The 7F explorer remains unchanged as the corpus-review surface; the chat is a
sibling surface in the same app shell, one React tree, sharing the picker,
transcript grammar, inspector components, and token layer.

The 7F authority rule is binding here too: the chat UI renders records the
runtime produced. It computes no exposure, evaluates no claim, applies no
redaction, holds no credential, and never re-times or reorders the artifact
stream.

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--0-naming-vocabulary-and-the-turn-model"></a>

#### 0. Naming, vocabulary, and the turn model

- Surface name in the UI: **Scenario chat** (header: “Capability scenario chat —
  mock control plane”).
- All 7F §0 vocabulary carries over exactly: **task** in copy; machine values
  (case IDs, `MCK-102`, grants, JSON) verbatim in `--pcr-font-mono`;
  disposition labels **Control plane / Always tool / Optional tool**; parity
  statuses **Pass / Fail / Intentional gap / Not run** always icon + text.
- A **turn** is one user message and everything the runtime records until the
  agent settles (model output, semantic calls/results, authorization
  decisions, control-plane actions, state changes, reconciliation events,
  and the turn parity verdict). Turns are numbered from 1 in artifact order.
- **Session start** is turn 0: the control-plane-owned seeding record (wake
  payload, checkout, initial tool exposure) that exists before any user
  input. It renders with full control-plane styling — the demo must show
  that work happened with no agent tool before the first message.

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--1-shell-and-information-architecture"></a>

#### 1. Shell and information architecture

Same Vite entry, same app shell as 7F (`examples/scenario-explorer/`), new
routes under `#/chat/…` (§9). No second app, no second token sheet.

Desktop (≥ 64rem), three regions, one React tree:

- **Left rail (`--pcr-rail-width`, 17rem):** the existing 7F scenario picker,
  reused as-is (search, facets, grouped case list). Selecting a case in chat
  context seeds a chat session for that scenario instead of a fake run.
- **Center column (fluid, max `--pcr-center-width`, 48rem):** the **chat** —
  session header, conversation, and composer. Primary surface, strongest
  hierarchy. The composer is pinned to the bottom of the column.
- **Right rail (26rem, proposed token `--pcr-activity-width`):** the
  **Activity stream** — the ordered per-turn evidence (§4). Open by default
  on desktop; it carries the acceptance evidence, so it is never a
  collapsed-by-default drawer on desktop.

Mobile (< 64rem): single column behind the established segmented control
pattern (a `radiogroup`, per 7F revision 4), with exactly two segments:
**Chat · Activity**. The segmented control is sticky at the top; the
composer is sticky at the bottom of the Chat segment (thumb zone). The
Activity segment contains the complete §4 stream as stacked cards — mobile
gets **all** the evidence, never a summary-only view. A count chip on the
Activity segment surfaces attention states without opening it
(“Activity · 1 deny”).

Density: diagnostic-console dense. All values from `--pcr-*` tokens only
(`DESIGN.md` principles 2–4); the two 7F token-layer overrides (badge
min-width / text-transform, 7F revision 5) apply to the chat surface too.

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--2-session-header-scenario-selection-reset-and-replay"></a>

#### 2. Session header, scenario selection, reset and replay

The session header replaces the 7F run header on chat routes:

- **Row 1:** case ID (mono) + title, group badge, disposition badge.
- **Row 2 — session status chip**, exactly one of:
  - **Live · Codex (bounded)** (accent surface) — a real model is connected
    through the server-side relay;
  - **Replay · deterministic** (muted surface) — the scripted session is
    playing or played;
  - **Idle** (muted) — seeded, no turns yet.
- **Row 3 — controls:** mode segmented control (`Replay (scripted)` default /
  `Codex (bounded)` when the relay is reachable — same availability and
  disabled-reason rules as 7F §3.1), **Reset session**, and **Replay**
  (re-runs the recorded session deterministically). Reset is a destructive
  affordance: it clears the session back to the seeded turn-0 state and asks
  for confirmation via the SDK `Dialog` (“Reset this session? The transcript
  and mock state return to the seeded scenario.” — Forgiveness). Replay
  needs no confirmation; it reproduces the identical timeline (7F
  determinism contract).
- **Parity-so-far chip:** “Parity · 2 turns pass” (success) or
  “Parity · turn 2 fail” (danger), deep-linking the newest parity entry in
  the Activity stream.

Scenario switching mid-session prompts the same reset confirmation (the mock
core is seeded per scenario; two scenarios never share mutable state).

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--3-chat-transcript"></a>

#### 3. Chat transcript

The conversation composes the frozen SDK chat kit: `conversation`,
`message`, `tool-item`, `reasoning-item`, `Composer`. Three actors render
with three distinct visual grammars (Similarity + Common Region — a stranger
must attribute any row to its actor in two seconds):

1. **User turns** — right-aligned message bubbles on `--pcr-accent-surface`.
2. **Model output** — left-aligned message cards on `--pcr-card` with the
   standard streaming affordances (token reveal, jump-to-latest, auto-follow
   inherited verbatim from Live console §1; reduced-motion renders instantly).
   Reasoning summaries, when the driver emits them, use `reasoning-item`
   behind its existing disclosure.
3. **Agent tool work** — semantic calls render inline in the conversation as
   collapsed `tool-item` cards on `--pcr-surface-raised`: operation ID
   (mono) + disposition badge + one-phrase outcome. Expansion shows the 7D
   descriptor fields exactly as in 7F §3.2 (arguments, result, claims,
   idempotency, redaction chips). Denied calls render in place on
   `--pcr-danger-surface` with the typed denial (operation, missing claim,
   reason) — never toast-only, never any protected state.
4. **Control-plane work** — full-width strips on `--pcr-muted` with the
   “Control plane” badge and the 7F gutter glyph, copy naming the actor
   plainly (“Control plane registered the interaction and scheduled the
   continuation wake — no agent tool exists for this.”). Turn 0 seeding uses
   this grammar.

**Turn activity strip (new, binding):** after each completed turn the
conversation appends a full-width summary strip for that turn:
`Turn 2 activity · 3 tools · 1 denied · 2 control plane · diff 2 domains ·
parity ✓`, rendered as a single button. Counts are icon + text, never color
alone. Activation opens that turn’s group in the Activity stream (desktop:
scroll + flash the group, same connect cue as 7F authorization rows;
mobile: switch to the Activity segment anchored at the group, with a
“Back to chat” affordance that restores scroll position). The strip is the
guaranteed per-turn bridge — evidence is reachable from the turn itself,
not only by scanning the rail (Recognition over Recall).

The composer is the SDK `Composer` with its existing state machine —
`idle / submitting / active-turn (Steer) / interrupting / disconnected /
terminal` — and keyboard contract (Enter sends, Shift+Enter newline, Escape
moves focus to Stop during a turn). In Replay mode the composer renders
`disconnected`-style with the reason “Scripted replay — switch to Codex
(bounded) to chat live” and the Replay control adjacent; free-text input is
a live-driver capability, not a replay capability.

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--4-activity-stream-per-turn-evidence"></a>

#### 4. Activity stream (per-turn evidence)

**Source of truth:** the ordered run artifact timeline plus per-turn
records (§10 data contract). The stream is grouped by turn; groups render
newest-last and auto-follow the conversation. Each **turn group** is a
collapsible section headed by `Turn N` + the same counts as the turn strip;
the newest turn group is expanded by default, earlier groups collapse to
their header (progressive disclosure; Miller — never all turns fully open).
Inside a group, ordered sections, each rendered only when non-empty, always
in this order:

1. **Exposed tools** — the turn’s exposure record: Always (N) / Optional (N,
   each with its unlocking grant) / Control plane — no tool (N), reusing the
   7F `ExposureList`. Collapsed to counts by default; the acceptance-critical
   full list is one disclosure away.
2. **Calls and results** — one row per semantic call: operation (mono),
   disposition badge, outcome; expansion identical to the inline tool card.
   Rows and their inline conversation twins highlight each other on
   selection (uniform connectedness).
3. **Authorization** — the turn’s slice of the 7F `AuthorizationTable`:
   decision (Allow/Deny, icon + text), claims considered, reason,
   redactions; denied rows on `--pcr-danger-surface`.
4. **Control plane** — the turn’s control-plane actions with their decision
   records (inputs considered, resulting state change, audit reference).
5. **State diff** — the 7F `StateDiff` scoped to the turn: per-domain change
   summaries, unchanged domains as one muted row, `field: before → after`
   in mono. Wake/reconciliation events (continuation scheduling, blocker
   resolution, terminal reconciliation) render here as rows in their
   domains, badged “Control plane”.
6. **Parity** — the turn verdict row (icon + text + assertion counts),
   expanding to the 7F `ParityPanel` assertion rows for that turn. The
   session-level verdict lives in the session footer group.

The stream ends with a **Session** group: cumulative diff against the seed,
session parity verdict, and the restraint note when the correct behavior was
absence (“No further operations — N forbidden operations, none invoked”,
7F §3.2 rule carried over).

A filter chip row at the top of the stream (`All · Tools · Authorization ·
Control plane · Diffs · Parity`) narrows sections across all turns;
filtering never deletes groups, it collapses non-matching sections (the
turn skeleton stays scannable). Filter state is view state, mirrored to the
route (§9), never protocol state.

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--5-actor-distinction-binding-summary"></a>

#### 5. Actor distinction (binding summary)

| Actor | Surface | Marker |
| --- | --- | --- |
| User | `--pcr-accent-surface` bubble, right-aligned | — |
| Model output | `--pcr-card` message card, left-aligned | streaming caret |
| Agent tool work | `--pcr-surface-raised` collapsed card, conversation-indented | mono operation + disposition badge |
| Control plane | `--pcr-muted` full-width strip | “Control plane” badge + gutter glyph |
| Denied (any) | `--pcr-danger-surface` in place | Deny icon + text |

No view — chat, activity, expanded detail — may render a fact without its
actor attribution. If a record ever lacks attribution, that is a 7C artifact
defect to fix upstream, not a UI guess.

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--6-credentials-redaction-denial"></a>

#### 6. Credentials, redaction, denial

7F §5 applies verbatim (including revision 11: redaction chips render
`••• redacted <rule>` inline, no tooltip-only disclosure). Additionally for
chat: the composer submits user text to the package-local runner only; in
Codex mode the provider credential stays server-side behind the same relay
boundary proven in SDK, and no user-typed text is ever written to
`localStorage` (a page reload may drop an unsent draft; that is the accepted
trade against persisting conversation content).

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--7-states-that-must-be-designed-not-defaulted"></a>

#### 7. States that must be designed, not defaulted

| State | Surface | Rendering |
| --- | --- | --- |
| No scenario selected | Chat + activity | Intro card (corpus stats + “Pick a scenario to start chatting” + three example deep links); activity rail shows the 7F corpus summary. No dead panels. |
| Seeded, no turns | Chat | Turn-0 control-plane strips render immediately (checkout, exposure); composer focused and ready in Codex mode; primed hint in Replay mode (“Replay the scripted session, or switch to Codex (bounded)”). |
| Turn streaming | All | Model card streams; composer in `active-turn` (Steer + Stop); the pending turn’s activity group shows a live-updating header (“Turn 3 · running”); controls that would corrupt the run (Reset, Replay, mode switch, scenario switch) disable with reasons. |
| Turn failed (harness/driver error) | Chat | Danger strip in place with the exact diagnostic and a “Retry turn” affordance; the partial activity group stays visible and is labeled partial. Never silently reset. |
| Denied operation | Chat + activity | §3/§4 danger rendering; the Activity segment chip counts denials. |
| Relay unavailable | Session header + composer | Codex option disabled with reason; Replay mode fully usable; composer disabled-reason names the relay, not a generic error. |
| Session terminal | Composer | `terminal` state with its existing hint (“This session is closed. Replay it or reset the session state.”). |
| Reset confirm | Dialog | §2; focus returns to the composer after either outcome. |
| Long JSON / long code / long unbroken strings | Everywhere | `overflow-wrap: anywhere` on prose and key-value values; `pre` blocks may scroll **internally** (x) with a visible affordance, but the page never scrolls horizontally at any viewport ≥ 320px — the 7F `min-w-0` discipline is a hard gate at 390×844. |
| Unknown case ID in route | Chat | The 7F named error card (“No scenario named …”) — not a silent home fallback (closes 7F revision 10’s accepted gap for chat routes). |

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--8-touch-keyboard-focus-accessibility"></a>

#### 8. Touch, keyboard, focus, accessibility

- Touch targets ≥ `--pcr-touch-target` (2.75rem) for segments, turn strips,
  group headers, filter chips, composer buttons.
- Landmarks: `nav` (picker), `main` (chat), `complementary` (activity);
  one `h1`; `F6` / `Control+Period` region cycling and the skip link carry
  over from 7F (revision 13) with the activity rail as the third region.
- Composer keyboard contract per §3; the turn strip and group headers are
  real `button`s; the mobile segment switch preserves and restores scroll
  position per segment.
- Focus order on a completed turn: model card → inline tool cards → turn
  strip → composer. After “Back to chat”, focus returns to the originating
  turn strip.
- Live regions: turn settle announces politely (“Turn 2 settled — 1 denied
  operation, parity pass”); a denial announces assertively once, when it
  lands (upgrading 7F revision 10’s interim).
- Streaming, flash cues, and auto-follow honor `prefers-reduced-motion`
  (instant/static variants, SDK rule). Contrast from existing token
  pairs; every status icon + text.

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--9-routes-and-determinism"></a>

#### 9. Routes and determinism

Hash routing, extending the 7F scheme:

```
#/chat                                   chat home (picker + intro)
#/chat/<case-id>                         live session, seeded (turn 0)
#/chat/<case-id>?replay=fake             deterministic scripted session, auto-played
#/chat/<case-id>?replay=fake&view=<chat|activity>&turn=<n>
#/chat/<case-id>?replay=fake&filter=<tools|authorization|control|diff|parity>
```

- `replay=fake` auto-plays the scripted session to completion; when the
  conversation and all activity groups are settled the shell sets
  `data-chat-state="settled"` (Playwright wait target; `pending` until then).
  Fixture time only, no wall-clock values, pixel-identical across loads at
  the same viewport — the 7F determinism contract applies unchanged.
- `view=activity` selects the Activity segment on mobile and scrolls the
  rail on desktop; `turn=<n>` anchors that turn’s group and expands it.
- Live chat routes (`#/chat/<case-id>` without `replay`) are the primary
  board experience and are exempt from pixel determinism; QA acceptance of
  live behavior uses the scripted routes plus one real Codex turn.
- Stable `data-testid`s (minimum new set): `chat-shell`, `session-header`,
  `session-status`, `chat-conversation`, `chat-turn-<n>`,
  `turn-activity-strip-<n>`, `activity-stream`, `activity-turn-<n>`,
  `activity-section-<turn>-<name>`, `activity-filter-<name>`, `composer`,
  `reset-session`, `replay-session`, `segment-chat`, `segment-activity`.
  7F testids keep their meanings.

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--10-package-local-implementation-guidance-7i"></a>

#### 10. Package-local implementation guidance (7I)

- **Reuse first.** The chat column composes the SDK chat kit
  (`conversation`, `message`, `tool-item`, `reasoning-item`, `Composer`,
  `Dialog`, `Badge`, `Banner`) — `RunnerConsoleApp` itself is *not* the
  shell (same 7F ruling: compose parts, don’t adopt the console’s
  session-timeline IA). The activity stream composes the existing explorer
  components: `ExposureList`, `AuthorizationTable`, `StateDiff`,
  `ParityPanel`, `ChannelEntry`, `RedactionChip`.
- **New explorer-local components** (one job each): `SessionHeader`,
  `TurnStrip` (the per-turn summary button), `ActivityStream` (turn
  grouping + filter chips), `ActivityTurnGroup`. Tokens only; the two
  candidate new tokens (`--pcr-activity-width: 26rem`,
  `--pcr-touch-target` if not yet minted) are proposed as token additions
  in the 7I PR, never inlined.
- **Data contract extension (owned by the runtime, not the UI):** timeline
  entries gain a `turn` number (0 = session seed); the artifact gains
  `turns[]` with per-turn `exposure`, `authorizationRecords`, `diff`,
  `reconciliationEvents`, and `parity`, each shaped exactly like their
  session-level 7F counterparts. A `user_message` timeline kind joins the
  existing five kinds. The session-level records remain and feed the
  Session group. The UI must not derive turn boundaries, per-turn diffs, or
  per-turn verdicts itself — if the runtime can’t supply a per-turn record,
  extend the runtime.
- **Driver seam:** Replay mode consumes recorded fixtures; Codex mode uses
  the bounded driver through the SDK relay. The chat UI is
  driver-agnostic — it renders whatever the artifact stream says happened.
- **Testing hooks 7I must ship:** component tests for `TurnStrip`,
  `ActivityStream` grouping/filtering, and per-turn diff/parity rendering;
  keyboard tests (composer contract, strip→group→back-to-chat focus
  round-trip, region cycling with the new rail); the §9 route determinism
  test; a 390×844 no-horizontal-scroll assertion on a long-JSON fixture;
  reduced-motion test; screenshot capture script for §11.

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--11-screenshot-acceptance-matrix"></a>

#### 11. Screenshot acceptance matrix

Evidence lands in `.paperclip-local/evidence/capability/` as
`scenario-chat-<slug>-<viewport>.png` at **1440×900** and **390×844**, captured
from §9 routes after `data-chat-state="settled"`. Mobile captures must show
the correct active segment and no horizontal scrollbar.

| # | Slug | Route | Expected visible evidence |
| --- | --- | --- | --- |
| 1 | `chat-home` | `#/chat` | Picker + chat intro; no dead panels. |
| 2 | `chat-session` | `#/chat/ix-checkbox-01?replay=fake` | Turn-0 control-plane strips; user/model/tool/control-plane grammars all distinguishable; turn activity strips with counts; composer in its mode-correct state; desktop shows the activity rail with the newest turn expanded. |
| 3 | `chat-denied` | `#/chat/ap-mcp-gate-01?replay=fake&view=activity&turn=2` | Denied call on danger surface in both conversation and authorization section; missing claim + reason; Activity segment chip counting the deny (mobile). |
| 4 | `chat-activity-diff` | `#/chat/ix-checkbox-01?replay=fake&view=activity&turn=3` | Turn group with exposure counts, calls, authorization, control-plane rows, per-turn state diff (changed vs unchanged domains), reconciliation/wake row, turn parity verdict. |
| 5 | `chat-streaming` | `#/chat/ap-mcp-gate-01?replay=fake&stage=streaming` | Streaming model card, composer `active-turn` (Steer/Stop), pending activity group header, disabled session controls with reasons. Exempt from pixel determinism; capture once per viewport. |

The scripted fixtures for `ix-checkbox-01` and `ap-mcp-gate-01` chat
sessions are new 7I fixtures (the 7F fake-agent plans are single-shot, not
conversational); they must script at least two user turns each so turn
grouping is actually exercised.

Acceptance procedure: UXDesigner reviews all ten images against this matrix
before 7I implementation is accepted; deviations are fixed or recorded as
revisions in this document — silent divergence fails the gate (7F §9 rule).

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--11a-revisions-recorded-during-7i-implementation-task-16916"></a>

#### 11a. Revisions recorded during 7I implementation (TASK-16916)

Silent divergence fails the §11 gate, so every deviation the implementation
made from §1–§11 is recorded here rather than left for a reviewer to discover.

1. **Mode names: `Scripted (deterministic)` / `Codex (bounded)`, and the
   composer stays usable in scripted mode.** §3 said replay mode renders the
   composer `disconnected` because "free-text input is a live-driver
   capability". With the provider relay unavailable in the package-local demo
   (the same 7F §3.1 condition), that rule would have made the phase's own
   acceptance — "a user can complete successful and denied mock Paperclip
   interactions from chat" — unreachable. Scripted mode therefore accepts a
   prompt and drives the next recorded turn against the live mock core, and the
   composer note says exactly that, with the number of scripted turns left. The
   board is never told a model wrote the reply.
2. **`replay=fake` plays once per session, not per route.** An explicit
   **Reset session** on a `replay=fake` route returns to the seeded turn 0 and
   stays there; the route's auto-play applies to the first session only.
   Otherwise reset would be undone in the same frame by the route replaying,
   which is the opposite of what §2 promises.
3. **`stage=streaming` added to §9.** §11 shot 5 said "live route, staged".
   Staging by hand is a race, so the route parameter holds the last scripted
   turn mid-reveal and the shell reports `data-chat-state="streaming"` — a
   stable, linkable wait target. `pending` covers the mid-reveal transition.
4. **`data-chat-state` lives on the shell, not only on `chat-shell`.** On the
   mobile Activity segment the chat column is hidden, so a wait target that
   only existed inside it was unreachable exactly where the evidence is. Both
   elements now carry it.
5. **Tool cards reuse the 7F transcript disclosure rather than the SDK
   `tool-item`.** `ToolItem` requires a reducer `SessionItemSnapshot`, which a
   semantic call is not. The 7F rendering already follows the same
   `pcr-disclosure` grammar `ToolItem` itself uses, and reusing it keeps one
   description of a semantic call across both surfaces. `Message`, `Composer`,
   `Dialog`, `Badge`, and `Banner` are used as specified.
6. **Turn 0 reports `Pass`, not a blank verdict.** The seed makes exactly one
   checkable claim — control-plane work with no agent tool — and reports a
   verdict over that claim alone. Turns that did no agent work and made no
   control-plane claim report `Not run`; no turn ever reports a verdict for
   work nobody did.
7. **A third authored turn for `ix-checkbox-01`.** §11 shot 4 asks for a
   wake/reconciliation row, but the mock core schedules the continuation wake
   when an interaction is **resolved**, not when it is requested. Turn 3 is the
   board answering its own checkbox — a control-plane-owned action with no
   agent tool — which is a better demonstration of the phase's point than a
   fabricated wake would have been. Shot 4's route is therefore `turn=3`.
8. **Filtering the picker no longer clears the selected case on the chat
   surface.** Narrowing the rail must not end a live session; the explorer
   keeps its existing behaviour.
9. **Evidence captures neutralise the sticky composer.** A full-page capture
   stretches the viewport to the content height, which leaves a sticky element
   floating mid-document. Pinning is proven by a browser test that scrolls the
   transcript and asserts the composer is still on screen.

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--11b-acceptance-review-rulings-task-16920-uxdesigner-2026-08-09"></a>

#### 11b. Acceptance review rulings (TASK-16920, UXDesigner, 2026-08-09)

Review method: all ten §11 captures inspected at full resolution, plus a live
pass against `demo:scenarios` at 1440×900 and 390×844 (scripted composer driven
interactively, streaming route inspected in-DOM). Shots 1–4 are **accepted**.
Shot 5 is **rejected pending revisions 12–14 below**; only shot 5 needs
re-capture.

Rulings on §11a: revisions 1, 2, 4, 5, 6, 7, 8, and 9 are **accepted** as
recorded. Notes where the ruling needed evidence beyond the text:

- **1 (composer usable in scripted mode) — accepted.** Verified live: a
  free-text prompt drives the next recorded turn; the status chip, mode
  segment, and the persistent composer note carry the attribution. The
  exhausted state is genuinely designed: with zero scripted turns left, a
  send runs a real `get_task_context` against the mock core and the reply
  says the script is finished and how to replay — no silent drop, no faked
  answer (Forgiveness; visibility of system status).
- **3 (`stage=streaming` route) — the route and wait-target approach are
  accepted**; hand-staged captures were a race and a deterministic stage is
  the right fix. The *current staging depth* fails §7 and the shot-5 matrix
  row — see revisions 12–13.
- **7 (`turn=3`) — accepted.** The mock core wakes on interaction
  *resolution*, not request; a board-owned resolution producing the real
  `wake.scheduled` row demonstrates the phase's point without fabricating a
  wake. Shot 4's evidence confirms the reconciliation row renders in the
  turn diff, badged Control plane.

Reviewer-recorded revisions (10–11 accepted as built, 12–14 are the fixes
shot 5 is gated on):

10. **Mobile keeps three segments: Scenarios · Chat · Activity.** §1 said
    "exactly two", which was written for the session surface and forgot that
    mobile has no other path to the picker; with two segments a phone user
    could never switch scenarios. The 7F segmented-control precedent (7F
    revision 4) already includes the picker segment. §1 is amended; the
    Activity count chip behaviour is unchanged. Accepted as built.
11. **Chat-home activity rail renders a purpose hint, not the 7F corpus
    summary.** §7 asked for the corpus summary in the rail; the intro card
    already carries the corpus stats, so repeating them one column away is
    redundancy, not information (Occam). The hint card instead sets the
    rail's mental model — what will appear there once a session starts — so
    the panel is neither dead nor duplicate. §7 is amended. Accepted as
    built.
12. **Fix required — staged streaming must hold the activity stream too.**
    At `stage=streaming` the transcript is held mid-turn and the chat shows
    "Turn 2 · running", but the activity rail renders the held turn fully
    settled: calls the transcript has not shown yet, the state diff, and a
    **parity verdict** — under a header promising evidence appears "as the
    conversation happens". A surface whose whole premise is honest evidence
    must not show a verdict for a turn it says is still running (§4 source
    of truth; §7 streaming row: "the pending turn's activity group shows a
    live-updating header"). Fix: scope the `ActivityStream` to the same
    reveal ceiling the transcript uses (`chat-surface.tsx` holds the
    transcript at `holdAt` but passes the full artifact to the rail); the
    held turn's group renders the running header and only the evidence
    revealed so far — no diff, no parity, no counts that include unrevealed
    calls.
13. **Fix required — the staged hold must leave a model card visibly
    mid-reveal.** The §11 shot-5 row's first expected item is "streaming
    model card"; the current hold point (`firstSequence + 2`) lands on tool
    entries for `ap-mcp-gate-01`, so the only caret on screen is the
    pending-turn strip's. Choose the hold so a model-output entry is
    partially revealed (caret + partial text on a `--pcr-card` message
    card), or stage against a turn whose early entries include model
    output.
14. **Fix required — disabled session controls need visible reasons.**
    During a running turn, Reset/Replay disable with the reason only in
    `title` — invisible in evidence, unreachable on touch, unannounced by
    screen readers (§7 says "disable with reasons"; same rule that banned
    tooltip-only redaction disclosure in 7F revision 11). Fix: one muted
    line adjacent to the controls (e.g. "Controls return when the turn
    settles."), wired via `aria-describedby`; keep the `title` if you like,
    it just can't be the only channel.

Re-acceptance: re-run deferred recorded-evidence campaign and hand back only the two
`chat-streaming` captures for review; shots 1–4 stand.

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--11c-re-acceptance-ruling-task-16920-closing-uxdesigner-2026-08-09"></a>

#### 11c. Re-acceptance ruling (TASK-16920 closing, UXDesigner, 2026-08-09)

Shot 5 (`chat-streaming`, both viewports, re-captured in `c8422d1aaa`) is
**accepted**. Revisions 12–14 verified against the new captures and the
code:

- **12 fixed.** The activity rail now consumes the same reveal ceiling as
  the transcript (`ChatActivityStream` takes the conversation's inclusive
  timeline ceiling); the held Turn 2 group renders the running header with
  only the revealed `request_approval` call, its denial, and the one
  authorization record — no diff, no parity verdict, no settled counts.
- **13 fixed.** The hold lands on a model card mid-reveal: partial message
  text with the caret on a `--pcr-card` message card, in addition to the
  pending-turn strip.
- **14 fixed.** "Controls return when the turn settles." renders as a
  visible muted line adjacent to the controls, wired via `aria-describedby`
  on all four mid-turn-disabled controls; `title` retained as a secondary
  channel.

Reproducibility spot-check in the review run: deferred recorded-evidence campaign re-run
produced **byte-identical** `chat-streaming` PNGs at both viewports.

15. **Post-capture copy change (demo-hardening commits `0566a9f3ca`,
    `362754a633`) — accepted, evidence refreshed.** After shots 1–4 were
    recorded, the composer helper gained a synthetic-demo disclaimer
    ("Synthetic demo only. Session state is memory-only and is cleared on
    reset, expiry, or restart; do not enter confidential or regulated
    data.") and the mock-core wording changed to "isolated" /
    "package-local". Both are improvements — the disclaimer is an honest
    trust signal consistent with this surface's premise, and the wording is
    more accurate — but they made the committed shot 1–4 captures stale
    (divergence would otherwise be silent, failing §11's own rule). The
    five affected PNGs (`chat-home` desktop, `chat-session` both,
    `chat-denied` desktop, `chat-activity-diff` desktop) were re-recorded
    at review time; the disclaimer verified to wrap cleanly at 390×844 with
    no horizontal scroll.

The §11 matrix is **fully accepted**. The gate is closed.

<a name="source-packages-paperclip-runner-docs-design-scenario-chat-ux--12-out-of-scope--rejected"></a>

#### 12. Out of scope / rejected

- All 7F §10 rejections stand (no Tailwind/Radix, no dark mode, no markdown
  renderer, no virtualization, no parity re-judging, no live-Paperclip
  affordances).
- **No bottom-sheet drawer on mobile.** The segmented Chat · Activity
  pattern is proven, keeps one React tree, and route-mirrors; a drawer adds
  a new component and an un-linkable state for no evidence gain. Rejected
  after comparison, not by omission.
- **No hiding of activity behind a “developer mode”.** Visible mock
  activity is the phase’s purpose; there is no toggle that suppresses the
  activity stream or turn strips.
- **No per-message edit/regenerate affordances.** The mock core’s
  determinism story is session-scoped (reset/replay), not message-scoped.
- Multi-session tabs, session persistence across reloads, and export are
  out of scope for the demo.

---

<a name="source-packages-paperclip-runner-docs-design-sdk-component-decisions"></a>

## SDK Extraction Decision Record

来源 `packages/paperclip-runner/docs/design/sdk-component-decisions.md`

<a name="source-packages-paperclip-runner-docs-design-sdk-component-decisions--sdk-extraction-decision-record"></a>

### SDK Extraction Decision Record

Date: 2026-08-08
Status: implemented

<a name="source-packages-paperclip-runner-docs-design-sdk-component-decisions--outcome"></a>

#### Outcome

The accepted Live console transport and reducer contracts were copied into a
versioned `0.1.2` public surface. The reference console and a deliberately
small second consumer import only public package subpaths. Live console and the
Replay–3 surfaces remain the comparison baseline.

<a name="source-packages-paperclip-runner-docs-design-sdk-component-decisions--promoted-contracts"></a>

#### Promoted contracts

The implementation promotes the framework-free client, `useRunnerConsole`,
all approved primitives and protocol views, and `RunnerConsoleApp`. Reducer
state and canonical events remain the only rendering authority. File, tool,
plan, terminal, failure, request, goal, lineage, connection, and replay views
do not maintain private protocol state.

The package exports `.`, `./browser`, `./react`, and `./styles.css`. React and
React DOM are peers; the surface adds zero runtime dependencies.

<a name="source-packages-paperclip-runner-docs-design-sdk-component-decisions--extension-surface"></a>

#### Extension surface

The implementation has exactly the five approved extension points:

1. item-body renderer;
2. request-detail renderer;
3. Composer leading and trailing slots;
4. scoped `--pcr-*` token overrides;
5. Fetch/EventSource/base-URL transport injection.

The mini consumer demonstrates all five. No new extension registry or
headless contract was added during implementation.

<a name="source-packages-paperclip-runner-docs-design-sdk-component-decisions--kept-out"></a>

#### Kept out

Markdown `Response`, highlighted `CodeBlock`, a persistent Context meter, a
command palette, headless distribution, dark mode, Tailwind/Radix, toasts,
and transcript virtualization remain rejected for the reasons in the approved
plan. Default text and `<pre>` output keeps protocol evidence inspectable;
consumers can opt into rich item bodies through the one renderer contract.

<a name="source-packages-paperclip-runner-docs-design-sdk-component-decisions--implementation-findings"></a>

#### Implementation findings

- Event IDs must not be deduplicated by the hook. Exact duplicate delivery is
  reducer input, so the shared reducer remains the sole duplicate authority.
- Node types are required only for browser-test and Vite configuration. They
  are not part of the browser runtime or public dependency surface.
- Token enforcement must inspect CSS custom-property definitions as well as
  component usage. The `pcr-` namespace is enforced across SDK sources.
- The reference console renders one React tree selected at the 900px
  breakpoint. Rendering two trees would duplicate landmarks, test IDs, and
  live regions.
- The compact layout keeps the transcript and composer as the primary view.
  A single accessible Menu opens session controls or the protocol inspector in
  a modal panel; secondary controls never replace or duplicate the chat tree.
- A real provider may explicitly disable goals. The consumer gates buttons on
  that capability and preserves the upstream diagnostic instead of emulating
  a goal.
- Real-provider steering timing is not a stable visual fixture. Fake-driver
  tests own race coverage; a safe real completion owns transport, identity,
  redaction, reconnect, and replay evidence.
- Minimal hosts may lack Playwright shared libraries. The package rootless
  helper runs the same browser commands from a run-owned cache.
- Assistant text uses the canonical reducer text but reveals queued additions
  progressively at the character level. Reduced-motion clients receive the
  complete current text immediately; protocol events and replay stay unchanged.
- A completed assistant item that contains a semantic result JSON object shows
  its summary and disposition as the primary agent response. Completion checks,
  remaining work, and the exact protocol JSON stay behind a `Completion details`
  disclosure, while the protocol inspector continues to expose the full event
  record.
- Transcript follow mode anchors the latest settled assistant response instead
  of terminal or diagnostic events appended after it. The complete ordered
  transcript remains available below the response, and manual scrolling still
  disengages follow mode.

<a name="source-packages-paperclip-runner-docs-design-sdk-component-decisions--compatibility-rule"></a>

#### Compatibility rule

`0.1.2` is the current frozen SDK surface. Any later removal or semantic change
to an export, hook field, component prop, `data-slot`, extension point, or
token needs a versioned compatibility decision. Additive protocol fields stay
forward-compatible; the schema and shared reducer remain authoritative.

<a name="source-packages-paperclip-runner-docs-design-sdk-component-decisions--direct-chat-presentation"></a>

#### Direct chat presentation

The reference console opens in a normal Codex chat mode. This mode sends plain
user text and permits follow-up turns in the same provider thread. It does not
add the Codex task envelope, semantic completion tools, or output schema.

The workspace sandbox and server-only provider authentication stay active.
The deterministic Codex fixtures remain selectable for protocol tests. The
chat layout removes decorative panel outlines and keeps the protocol inspector
available on demand. The header includes a package version and an iteration
emoji so a reviewer can identify the deployed build.

<a name="source-packages-paperclip-runner-docs-design-sdk-component-decisions--terminal-diagnostics-and-responsive-wrapping"></a>

#### Terminal diagnostics and responsive wrapping

`TranscriptItemEntry.debugEvents` is an additive, optional projection of the
canonical item events already retained by the client. `ToolItem` shows this
data in a nested folded disclosure rather than inventing a second diagnostic
model. Long commands, payloads, and assistant text wrap within the center
column; mobile layouts keep every transcript descendant intrinsically
shrinkable so the page does not gain a horizontal scrollbar.

---

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter"></a>

## Standalone Thin Paperclip Adapter Boundary

来源 `packages/paperclip-runner/docs/design/standalone-thin-paperclip-adapter.md`

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--standalone-thin-paperclip-adapter-boundary"></a>

### Standalone Thin Paperclip Adapter Boundary

> **Scope correction — 2026-08-09:** The board superseded real Paperclip
> installation and live-instance execution for the current checkpoint. Active
> Standalone work is limited to the standalone demo runner and demo page under
> `packages/paperclip-runner/`. Product/server/database sections below are
> retained as historical design context, not current execution instructions.

Status: design approved; remediation 8 documentation reconciliation complete; final CTO gate pending
Date: 2026-08-09
Decision scope: the first feature-flagged Paperclip native run, including the
normative native finalizer and server-owned Section 18 status arbitration

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--decision"></a>

#### Decision

Paperclip will integrate the native runner through two public package ports:

- `NativeSessionBackend` owns a normalized native session and hides the
  package's concrete `HarnessDriver` and Codex implementation.
- `ControlPlanePort` accepts validated PRP events and terminal results from the
  package and exposes durable acknowledgement and replay cursors.

The two ports are complementary, not two core implementations. The runner
package supplies the `NativeSessionBackend` implementation; Paperclip supplies
the server-bound `ControlPlanePort` implementation. The core adapter only
composes those public contracts and translates the final result into existing
Paperclip types. It does not implement a native backend or contain runner
behavior.

The dependency direction is one way:

```text
server heartbeat orchestration
  -> PaperclipNativeRuntimeAdapter (core seam)
      -> @paperclipai/paperclip-runner public contracts
          -> NativeSessionBackend -> package-owned driver/runner logic
          -> ControlPlanePort      -> server-bound Paperclip implementation
```

`packages/paperclip-runner/` never imports `server/`, `packages/db/`,
`packages/shared/`, or a Paperclip service. The server may import the public
package. The core seam may translate company-scoped Paperclip records into the
public input types, persist protocol records, and convert one terminal native
result into the existing `AdapterExecutionResult`. It must not contain driver,
provider, reducer, outbox, reconnect, or process-supervision logic.

This remains a narrow, default-off tracer: it does not enable native execution
by default, migrate legacy runs, or add browser UI. “Thin” limits where runner
behavior lives; it does not remove the normative completion contract. Standalone
is complete only when the additive native finalizer applies the complete
Section 18 arbitration contract required by the spike exit criteria and NR-006.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--why-the-current-sketches-need-one-package-local-reconciliation"></a>

#### Why the current sketches need one package-local reconciliation

The original `ControlPlanePort` and `NativeRunEvent` sketch proves the Conformance
lifecycle, while the accepted Replay-5 path uses `PrpEvent`,
`PrpStructuredRunResult`, durable source sequences, and replay. Before the real
adapter is added, the package contract must be reconciled without importing
Paperclip types:

```ts
interface ControlPlanePort {
  openRun(input: OpenControlPlaneRunInput): Promise<void>;
  appendEvent(event: PrpEvent): Promise<{
    highestContiguousSourceSeq: number;
    disposition: "committed" | "duplicate";
  }>;
  replayEvents(input: {
    runId: string;
    sourceInstanceId: string;
    afterSourceSeq: number;
    limit: number;
  }): Promise<{
    events: PrpEvent[];
    highestContiguousSourceSeq: number;
  }>;
  completeRun(input: {
    result: PrpStructuredRunResult;
    terminal: PrpTerminalState;
  }): Promise<void>;
}
```

The exact exported names may stay source-compatible through overloads, but the
observable contract above is required. The Conformance fixture may be adapted
inside the package; no production adapter may invent a second event type.

`NativeSessionBackend` remains the control-plane-facing session contract. A
package-local backend adapts `HarnessDriver`/`HarnessSession` into it, including
the accepted semantic result stored in the harness snapshot. Paperclip core
must not construct `CodexAppServerDriver` or inspect provider notifications.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--core-branch-point"></a>

#### Core branch point

The sole execution branch belongs in `server/src/services/heartbeat.ts` after
the existing environment lease and workspace realization have succeeded and
immediately before `adapter.execute(...)` today:

```ts
const mode = resolveNativeRuntimeMode({ settings, agent, run, issue, target });
await persistResolvedNativeRunEnvelope({ run, issue, mode, contract, target });

const adapterResult = mode.kind === "native"
  ? await nativeSessionRuntime.execute(
      buildNativeExecutionInput({ run, issue, mode, contract, target, session }),
    )
  : await adapter.execute(existingLegacyExecutionContext);
```

Everything before the branch remains Paperclip-owned preparation. Shared
cleanup after either branch still owns usage/cost accounting, session and agent
state, audit/live events, environment lease release, runtime service release,
and scratch cleanup. Native mode replaces only the legacy terminal heuristic:
after the existing `workspace_finalize` barrier, `NativeRunFinalizer` preserves
the typed result, classifies evidence, builds an immutable assessment, calls
the pure `StatusArbiter`, and commits the run/issue/liveness effects atomically.
Legacy mode retains the current finalizer byte-for-byte.

The native adapter returns through `AdapterExecutionResult` with an additive,
strictly validated `nativeFinalization` discriminator. Existing adapters omit
that field. Native run terminal state is taken only from the persisted run
profile plus that typed discriminator; exit code and model-authored fields in
`resultJson` are diagnostics and are never native fallback heuristics.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--durable-native-run-envelope-and-recovery-boundary"></a>

#### Durable native run envelope and recovery boundary

Standalone uses first-class columns and the Section 18 tables, not keys hidden in
`context_snapshot` or `result_json`.

`heartbeat_runs` gains these exact fields:

```text
runtime_mode                 text not null default 'legacy'
runtime_mode_resolver_version text null
runtime_mode_reason          text null
runtime_mode_resolved_at     timestamptz null
runner_profile_json          jsonb null        -- redacted resolved snapshot
runner_instance_id           uuid null
native_session_id            uuid null
driver_kind                  text null
driver_version               text null
completion_contract_id       uuid null references completion_contracts
completion_contract_sha256   text null
next_event_seq               bigint not null default 1
native_phase                 text null
native_phase_updated_at      timestamptz null
```

The selection transaction locks the run row and writes `runtime_mode`, the
resolver version/reason/timestamp, redacted profile, realized target identity,
and the immutable completion-contract reference before any native provider, runner,
or harness invocation. `runtime_mode='native'` without a valid contract/profile
is a fail-closed native setup/finalization error; it never means legacy.

Terminal claims are stored in the normative append-only
`native_run_results` table (`company_id`, `issue_id`, `run_id`, `turn_id`,
`completion_contract_id`, caller IDs, `server_fingerprint`, `schema_status`,
`rejection_code`, the safe original `result_json`, and `canonical_sha256`). One
row-locked `native_run_finalizations` coordinator per run records `phase`,
`attempt`, lease, `result_id`, `assessment_id`, `decision_id`, and redacted
failure/retry fields. Receipt of a terminal result is acknowledged only after
the result row and coordinator `result_id` commit.

The rest of the finalization storage uses the exact Section 18.7 field sets:

| Durable record | Exact fields added/used |
|---|---|
| `completion_contracts` | `id`, `company_id`, `issue_id`, `revision`, `schema_version`, `policy_version`, `risk`, `completion_authority`, `incomplete_criteria_policy`, `contract_json`, `canonical_sha256`, `created_by_actor_type`, `created_by_actor_id`, `created_at`, `supersedes_contract_id` |
| `native_run_results` | `id`, `company_id`, `issue_id`, `run_id`, `turn_id`, `completion_contract_id`, `caller_result_id`, `caller_dedupe_key`, `server_fingerprint`, `schema_status`, `rejection_code`, `result_json`, `canonical_sha256`, `created_at` |
| `native_run_finalizations` | `run_id`, `company_id`, `issue_id`, `phase`, `attempt`, `lease_owner`, `lease_expires_at`, `result_id`, `assessment_id`, `decision_id`, `failure_code`, `failure_detail`, `next_attempt_at`, `created_at`, `updated_at` |
| `work_assessments` | `id`, `company_id`, `issue_id`, `run_id`, `turn_id`, `contract_id`, `result_id`, `trigger_kind`, `trigger_ref`, `trigger_capability`, `trigger_actor_company_id`, `prior_issue_status`, `prior_status_version`, `prior_decision_id`, `policy_version`, `assessment_json`, `input_digest`, `supersedes_assessment_id`, `created_at` |
| `status_decisions` | `id`, `company_id`, `issue_id`, `assessment_id`, `decision_version`, `policy_version`, `from_status`, `to_status`, `reason_code`, `decision_json`, `decision_digest`, `application_state`, `supersedes_decision_id`, `applied_at`, `created_at` |
| `status_decision_effects` | `id`, `company_id`, `issue_id`, `decision_id`, `ordinal`, `effect_kind`, `target_type`, `target_id`, `idempotency_key`, `payload`, `delivery_state`, `attempt_count`, `next_attempt_at`, `last_error`, `delivered_at`, `created_at`, `updated_at` |
| `issues` | new `status_version bigint not null default 0` and `last_status_decision_id uuid null`; existing status/liveness/lock fields remain projections |

Their unique keys, company foreign keys, immutable/supersession rules, and
effect-ledger semantics are unchanged from Section 18.7. `heartbeat_runs` also
gets only a compact result/finalization read projection in `result_json`; that
JSON is never the source of truth.

Byte equivalence means equality after the Section 18.8 canonical serializer:
UTF-8 JSON, recursively sorted object keys, protocol-order arrays, UTC RFC 3339
timestamps with millisecond precision, lowercase UUIDs, absent optionals
omitted, and bounded numeric serialization. Prose is preserved byte-for-byte
after schema normalization with no locale/Unicode compatibility folding. The
hashed material includes the complete validated envelope and server-bound
run/session/turn/contract identity, but excludes transport-only delivery
metadata. The server stores SHA-256 of those bytes. Reusing a source
event ID, source sequence, caller result ID, or caller dedupe key with another
hash is a replay conflict with no acknowledgement or effects. Equivalent
retries, including fresh caller keys with the same server fingerprint, return
the already committed canonical row and cursor.

Recovery never re-runs the resolver. Startup and periodic reconciliation read
`heartbeat_runs.runtime_mode`; for native rows they follow
`native_run_finalizations.result_id` to `native_run_results` and resume the
first missing durable phase. This remains true when the instance flag or agent
profile has since been disabled, the server restarted, or the runner process
disconnected. A disabled flag affects only runs whose mode has not yet been
resolved (`runtime_mode_resolved_at is null`).

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--feature-flag-selection-and-kill-switch"></a>

#### Feature flag, selection, and kill switch

The global gate is `instance.experimental.enableNativeRunner`, default `false`.
It is server/API configurable in the first slice; there is no UI control. The
per-agent opt-in is stored in the existing company-scoped
`agents.runtime_config` JSON:

```json
{
  "nativeRunner": {
    "mode": "native",
    "backend": "codex_app_server",
    "protocolVersion": 1
  }
}
```

The resolver is pure and versioned. Its inputs are the instance flag, the
persisted agent profile, the authenticated run/agent/issue records, and the
realized execution target. It does not read model output or PRP events.

| Global flag | Agent profile | Eligibility | New run mode |
|---|---|---|---|
| off | any | any | legacy |
| on | absent or `legacy` | any | legacy |
| on | `native` | eligible | native |
| on | `native` | ineligible before selection | rejected before invocation |

Initial eligibility is intentionally narrow: an issue-bound standard run, a
same-company active `codex_local` agent, protocol version 1, and a local
execution target with an already-realized workspace. Remote environments,
unscoped timer wakes, skill tests, task bridges, low-trust review, and other
drivers remain legacy or are rejected when explicitly misconfigured as native.

The resolved mode, resolver version, and non-secret reason code are persisted
on the heartbeat run before invocation. An active run never changes modes.

Turning `enableNativeRunner` off is the kill switch:

- queued and future runs resolve to legacy;
- an already-selected native run remains native until terminal, drained, or
  cancelled through the existing run-cancellation path;
- replays and recovery use the persisted mode even while the flag is off;
- no native error may retry the same run through `adapter.execute`.

This gives rollback without dual execution or ambiguous event history.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--company-authentication-and-threat-boundary"></a>

#### Company, authentication, and threat boundary

The real `ControlPlanePort` is constructed inside the server with a bound
`companyId`, `runId`, `issueId`, `agentId`, and `sourceInstanceId` loaded from
authoritative rows. Every method compares incoming identity fields with that
binding and rejects generically before persistence on any mismatch.

The native branch does not spread or pass the legacy `context`, `runtimeConfig`,
`AdapterInvocationMeta`, or `process.env`. `buildNativeExecutionInput` is the
only constructor and returns this closed, strict schema (`unknown` keys are
rejected at the server/package boundary):

```ts
interface NativeExecutionInputV1 {
  schema: "paperclip.native-execution-input.v1";
  binding: {
    companyId: string;
    runId: string;
    issueId: string;
    agentId: string;
    executionWorkspaceId: string;
  };
  task: {
    identifier: string;
    title: string;
    description: string | null;
    workMode: "standard";
  };
  workspace: {
    cwd: string;
    repoUrl: string | null;
    repoRef: string | null;
    branchName: string | null;
  };
  session: {
    normalizedSessionId: string | null;
    driverKind: "codex_app_server";
    protocolVersion: 1;
  };
  completionContract: {
    id: string;
    sha256: string;
    schemaVersion: string;
    contract: StrictCompletionContractInput;
  };
  interactionResponses: NativeInteractionResponseEnvelope[];
  credentialBindings: NativeCredentialBindingRef[];
}
```

`credentialBindings` contains only opaque binding IDs, service/destination
policy, expiry, and non-secret display metadata. A broker or trusted launch
boundary may resolve a binding outside the model process; neither gateway
tokens nor secret values are fields in this input. Likewise, interaction
responses are the typed, destination-bound response envelopes from the native
interaction bridge, not a wake payload.

The package then builds a still smaller `NativeModelEnvelopeV1` from only
`task`, the safe workspace location, the completion schema, and applicable
typed interaction responses. Binding IDs, credential binding refs, runner
profile, and driver/session control data stay outside model-visible content.
There is no escape hatch such as `extra`, `metadata`, arbitrary `context`, or
arbitrary `env` in either schema.

The runner, package driver, and model/harness never receive:

- the local agent JWT, `PAPERCLIP_API_KEY`, a board session, or a board API key;
- managed MCP gateway credentials, runner-lease/bootstrap credentials, or
  credential-broker secret material;
- rendered Paperclip wake text, Paperclip skill instructions, the Paperclip API
  manual, or run-scoped skill material;
- raw `process.env`, agent/project/routine env maps, `runtimeConfig.env`, or the
  legacy adapter's generic execution context;
- authority to choose a company, issue, agent, policy, approval, or status;
- database access or a public issue-mutation endpoint;
- resolved secret values in events, snapshots, diagnostics, or digests.

The native constructor never reads the already-built legacy wake/context
object, and the native branch occurs before local-agent JWT construction,
managed-MCP gateway materialization, and legacy adapter invocation. Tests seed
unique canaries into every forbidden source, recursively
inspect the backend launch input and captured model request, and assert that no
key, value, serialized canary, or object reference crosses the native boundary.

The server-side port is an in-process capability for the first tracer. A future
runner WebSocket must authenticate a one-time runner lease and bind to the same
server-owned values; that transport is not part of this issue.

Threats and required responses:

| Threat | Required response |
|---|---|
| Event names another company/run/session | Generic rejection, no lookup disclosure, no write |
| Same source ID or sequence with different bytes | `native_event_replay_conflict`; fail native run closed |
| Caller supplies status, approval, or policy outcome | Preserve as untrusted payload at most; never apply |
| Event/result contains a known credential | Redact before diagnostics and reject persistence of the unsafe payload |
| Legacy context or raw env reaches native constructor | Validation/test failure before provider invocation |
| Native port or event store is unavailable | Do not acknowledge; runner keeps its durable outbox; fail/recover without legacy fallback |
| Flag is disabled after a run started | Finish/cancel the persisted native mode; never splice legacy execution into it |

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--governance-and-status-authority"></a>

#### Governance and status authority

PRP events and `reportedWorkDisposition` are reports, not organizational
commands. The Standalone tracer does not add a runner-accessible issue status API.

- Existing board/user issue routes remain authorized organizational command
  paths. For native finalization, `StatusDecisionCommitter` is the only
  server-internal status writer and it applies only a `StatusArbiter` decision.
- Existing execution-policy participants remain the only execution-decision
  authority.
- Existing approval and interaction services remain the only materialization
  and decision paths. A native request cannot approve itself or translate an
  interaction into a formal approval.
- Existing budget checks decide whether dispatch is allowed and existing
  budget hard-stop cancellation remains authoritative.
- Existing activity logging records flag changes, runtime selection, run
  terminal state, cancellation, and any later governed mutation.

The native result and reported disposition are preserved as claims. The
additive native finalizer then applies the complete normative Section 18 flow:
immutable `CompletionContractService` revision, authenticated
`NativeResultIngestor`, exactly-once workspace finalization,
`EvidenceClassifier`, immutable `WorkAssessmentService` snapshot, pure
versioned `StatusArbiter`, serialized `StatusDecisionCommitter`, durable effect
ledger, and `NativeFinalizationReconciler`.

Shadow computation remains mandatory at MIG-04/MIG-05, but it is a rollout
stage, not the Standalone scope or exit state. Standalone evidence must proceed through
MIG-06 for one allowlisted internal company/agent and prove an applied decision.
Rollout can then be disabled again; already-selected native rows still reconcile
as native. If the complete corpus or application gate cannot pass, Standalone stays
blocked rather than shipping a contradictory shadow-only substitute.

The arbiter may choose `done`, `in_review`, `blocked`, continued `in_progress`,
or preserve-on-finalization-failure. Non-terminal decisions atomically create
the named reviewer/approval/interaction/delegated-review/monitor, blocker owner
and action, continuation, or recovery action required by Section 18. A reported
`done` never directly closes an issue. Board/user status races increment
`issues.status_version`; the losing native finalizer reloads and appends a
superseding assessment instead of overwriting organizational authority.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--existing-lifecycle-mapping"></a>

#### Existing lifecycle mapping

| Paperclip concern | Standalone mapping | Owner |
|---|---|---|
| Checkout and issue execution lock | Unchanged; resolved before native selection | Existing issue/heartbeat services |
| Budget and pause gate | Unchanged pre-dispatch check | Existing budget/invokability services |
| Workspace preparation | Unchanged; native receives the realized cwd/target only | Environment/workspace orchestrators |
| Session execution | `NativeSessionBackend` through package-owned runtime loop | Runner package |
| Event validation/reducer semantics | Accepted PRP schemas and reducer | Runner package |
| Event commit/ACK/replay | Bound `ControlPlanePort` implementation | Thin server adapter |
| Cancellation | Existing cancel route invokes a registered native cancel handle, then existing terminal cleanup | Heartbeat + package session |
| Workspace finalization | Existing `workspace_finalize` barrier after native execute returns | Heartbeat/workspace services |
| Run terminal state | Validated discriminator after workspace finalization, coordinated with native finalization | Thin adapter + native finalizer |
| Issue status | Section 18 assessment, arbitration, CAS, and atomic liveness effects | Native finalizer + existing issue/governance services |
| Approvals/interactions | Typed native bridge materializes through existing services; unsupported/forged requests fail closed and cannot self-approve | Native interaction bridge + existing governance services |
| Usage/cost/session state | Converted to existing `AdapterExecutionResult` fields | Existing heartbeat finalizer |
| Audit/live events | Existing activity and heartbeat event publication | Existing services |
| Lease/runtime/scratch release | Existing `finally` path | Existing heartbeat/environment services |

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--cancellation-seam"></a>

##### Cancellation seam

The heartbeat service already cancels process-backed adapters through
`runningProcesses`. Native sessions need one additional run-scoped registry of
idempotent cancel functions. `cancelRunInternal`, agent pause, budget pause, and
shutdown drain call the same registry before their current status/cleanup
writes. The package implementation performs `session.cancel`/`interrupt` and
`close`; provider process escalation remains package-owned. Registering a
cancel handle does not grant status authority.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--native-event-persistence-and-replay"></a>

#### Native event persistence and replay

The first slice extends `heartbeat_run_events` rather than creating a parallel
operator timeline. Nullable native-source columns keep legacy rows unchanged:

```text
source_instance_id
source_event_id
source_seq
source_payload_sha256
protocol_schema_version
```

Required unique indexes (the source identities are partial):

```text
(run_id, seq)
(run_id, source_event_id) where source_event_id is not null
(run_id, source_instance_id, source_seq)
  where source_instance_id is not null and source_seq is not null
```

Every writer uses one server-owned `appendHeartbeatRunEvent` transaction.
`nextRunEventSeq(max(seq)+1)` is removed. The transaction:

1. validates the event and bound company/run/agent identity;
2. locks the owning `heartbeat_runs` row `FOR UPDATE`;
3. checks source-event/source-sequence deduplication before allocating a
   canonical sequence;
4. canonicalizes and hashes the complete event payload;
5. inserts with `seq = heartbeat_runs.next_event_seq`, then increments
   `next_event_seq` in the same transaction;
6. on a dedup conflict, loads the canonical row and accepts only an equivalent
   hash without consuming a sequence;
7. computes the highest contiguous committed native source sequence; and
8. publishes/acknowledges only after commit.

The same allocator is mandatory for lifecycle, stdout/stderr, cancellation,
workspace, adapter, recovery, and native PRP events. Publication happens from
the committed row/outbox, never between allocation and commit. Concurrent
cancel/lifecycle/native appends therefore serialize on the per-run row and the
database unique `(run_id, seq)` constraint is the final guard.

The expand migration changes event `seq` and run `next_event_seq` to `bigint`.
For each existing run it first preserves the earliest row for every existing
sequence; if historical duplicates exist, it deterministically moves only the
later duplicates (ordered by `created_at, id`) to fresh values above that run's
old maximum and records duplicate counts in migration verification output. It
then sets `next_event_seq = max(seq) + 1` (or `1` for an empty run), installs
the unique constraint, and only then deploys the shared writer. Legacy event
payloads/source-null behavior are unchanged; no synthetic native source fields
or finalization history are backfilled.

Replay reads the same rows by the bound run/source instance, ordered by
`source_seq`, after an exclusive cursor. A gap is reported and never hidden by
canonical server sequence. Legacy rows have null native-source fields and are
unaffected. Existing `/api/heartbeat-runs/:runId/events` remains the operator
read path; no new public mutation route is required.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--failure-behavior"></a>

#### Failure behavior

1. Failures before mode persistence use the existing setup-failure path.
2. A native eligibility/configuration error never invokes a provider.
3. After native mode is persisted, every error stays native and uses a stable
   `native_*` error code; there is no legacy retry for that run.
4. Missing, inconsistent, or invalid `nativeFinalization` fails the run with
   `native_finalization_missing` or `native_finalization_invalid`.
5. Workspace-finalization failure wins over a successful reported result. The
   report remains persisted for inspection, the run is failed, and issue status
   is preserved.
6. Cancellation is idempotent. Late native completion cannot overwrite a
   cancelled heartbeat run because the existing conditional terminal write
   remains authoritative.
7. Event replay conflict, company mismatch, auth mismatch, unsafe payload, or
   acknowledgement ambiguity fails closed and never mutates issue governance.
8. A native runtime request that the tracer does not support is declined with
   `native_runtime_request_unsupported`; it is not auto-approved.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--mock-versus-real-conformance-strategy"></a>

#### Mock-versus-real conformance strategy

The package exports one table-driven `ControlPlanePort` conformance suite. It
runs unchanged against:

1. `MockControlPlaneAdapter`, with deterministic in-memory storage; and
2. `PaperclipControlPlanePort`, with a real test database, heartbeat run, issue,
   agent, and company binding.

Both adapters produce a normalized snapshot containing canonical PRP events,
source cursors, duplicate dispositions, terminal result, and failure code. The
suite compares snapshots while excluding database IDs and wall-clock fields.
The real suite adds authorization and transaction assertions that a mock cannot
prove. A separate deterministic fake backend drives both ports. Real Codex is a
smoke proof only and does not replace the deterministic matrix.

Required shared cases:

- open, append, terminal happy path;
- ordered replay after every cursor;
- identical duplicate event and terminal replay;
- conflicting duplicate ID and conflicting source sequence;
- source gap and recovery after missing event arrives;
- wrong run/session/company/agent identity;
- terminal before result and event after terminal;
- cancellation before turn, during turn, and after terminal;
- connection loss before and after commit acknowledgement.
- concurrent lifecycle, cancellation, native, and log appends with one
  gap-free canonical server sequence and stable replay after restart;
- terminal-result replay before/after acknowledgement with one canonical
  `native_run_results` row and one finalization coordinator;
- process loss and flag disablement after result persistence, proving recovery
  uses only the persisted native run envelope.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--test-matrix"></a>

#### Test matrix

| ID | Concern | Mock | Real Paperclip | Legacy assertion |
|---|---|---:|---:|---|
| P6-01 | Default flag off | — | yes | `adapter.execute` called exactly once; no native rows |
| P6-02 | Per-agent opt-in absent | — | yes | Same as current path |
| P6-03 | Eligible native selection | yes | yes | Legacy adapter not called |
| P6-04 | Persisted mode survives flag change | yes | yes | No mid-run mode switch |
| P6-05 | Kill switch before dispatch | — | yes | New run uses legacy once |
| P6-06 | Workspace cwd/branch/identity | yes | yes | Same realized workspace and finalize barrier |
| P6-07 | Workspace finalize failure | yes | yes | Failed run; result preserved; issue unchanged |
| P6-08 | Budget blocked before dispatch | — | yes | Neither native nor legacy provider starts |
| P6-09 | Budget hard stop during native run | yes | yes | One cancel, normal lease/resource cleanup |
| P6-10 | Manual/agent-pause cancellation | yes | yes | Idempotent native cancel and terminal race guard |
| P6-11 | PRP append/ACK/replay | yes | yes | Legacy event rows unchanged |
| P6-12 | Duplicate replay | yes | yes | One semantic event, stable cursor |
| P6-13 | Conflicting replay | yes | yes | Native fails closed; no legacy fallback |
| P6-14 | Cross-company/run/agent forgery | — | yes | Generic denial, zero rows, no disclosure |
| P6-15 | Typed input/credential isolation | yes | yes | JWT, API key, MCP credentials, wake/skills, raw env/context canaries absent from package and model |
| P6-16 | Durable mode/result recovery | yes | yes | Restart/flag-off/process-loss resumes persisted native result and coordinator |
| P6-17 | Canonical allocator concurrency | yes | yes | Lifecycle/cancel/native/log writers produce unique `(run_id, seq)` and stable replay |
| P6-18 | Migration/backfill | — | yes | Legacy duplicate repair, `next_event_seq`, bigint, uniqueness, and null native fields proven |
| P6-19 | Terminal result idempotency/conflict | yes | yes | One canonical result/finalization; changed bytes fail closed |
| P6-20 | Reported `done` with satisfied contract | yes | yes | Claim stored; server assessment/arbiter/committer applies authoritative `done` once |
| P6-21 | Incomplete/rejected evidence | yes | yes | Arbiter preserves or creates a valid blocker/review/continuation path; never trusts prose |
| P6-22 | Governance/status forgery | yes | yes | Caller status/policy/approval fields rejected; zero authoritative effects |
| P6-23 | Native interaction bridge | yes | yes | Durable materialization/typed response, no invalid issue status or credential exposure |
| P6-24 | Board/cancel/dependency race | yes | yes | `status_version` CAS and superseding assessment; no reopen/duplicate effect |
| P6-25 | Missing/invalid native finalization | yes | yes | Native run fails with named recovery; no legacy heuristic |
| P6-26 | Workspace finalization ordering | yes | yes | Workspace success precedes assessment; failure prevents `done` and preserves claim |
| P6-27 | Non-terminal liveness effects | yes | yes | Reviewer/blocker/continuation/recovery entity commits atomically with status |
| P6-28 | Kill switch during arbitration | yes | yes | Existing native coordinator finishes/reconciles; new run selects legacy |
| P6-29 | Cost/usage/session projection | yes | yes | Existing field meanings unchanged |
| P6-30 | Activity/live/effect ledger | — | yes | Selection/result/decision/effects/cancel audited and published once |
| P6-31 | Section 18.13 corpus | yes | yes | Every SD/TC/ATT/LIVE/REC/COMP/MIG fixture emits a joinable consumer result |
| P6-32 | Full legacy targeted regression | — | yes | Byte-equivalent result/events/UI-read snapshot; zero native history rows |

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--exact-implementation-sequence"></a>

#### Exact implementation sequence

1. Reconcile `ControlPlanePort` with accepted PRP events/results and add the
   shared mock conformance suite. No core files change in this step.
2. Add the package-local `HarnessDriver` to `NativeSessionBackend` adapter and a
   deterministic fake-backend executor. Keep provider/process logic packaged.
3. Expand storage: add first-class run-mode/contract/sequence fields, native
   result/finalization/assessment/decision/effect tables, `issues.status_version`,
   and nullable native event-source columns. Run production-shaped migration
   and legacy snapshot tests before enabling any writer.
4. Replace every heartbeat event writer with the shared per-run transactional
   allocator, backfill `next_event_seq`, add unique `(run_id, seq)`, and prove
   concurrent lifecycle/cancel/native/log appends.
5. Implement the server-bound `PaperclipControlPlanePort` with constructor
   binding, canonical-byte deduplication, commit-before-ACK replay, and terminal
   result idempotency.
6. Add the default-off instance flag, parse the per-agent profile, materialize
   immutable completion contracts, and persist the resolved native run envelope
   before invocation. Test resolver/kill-switch precedence and restart recovery.
7. Add strict `NativeExecutionInputV1`/`NativeModelEnvelopeV1` validators and
   the explicit constructor. Prove forbidden legacy context and credential
   canaries cannot reach package, driver, model, event, result, log, or digest.
8. Add `nativeFinalization` to `AdapterExecutionResult`, the package executor,
   native cancel registry, and the single heartbeat branch. Keep legacy JWT,
   MCP, prompt/context, and adapter invocation construction entirely on the
   legacy branch.
9. Implement the Section 18 services: result ingestion, workspace-first native
   finalization, evidence classification, assessment, pure arbiter, serialized
   decision/effect commit, interaction bridge, and reconciler. Version every
   existing issue-status writer before enabling native application.
10. Execute MIG-01 through MIG-05 with the unchanged Section 18.13 fixture
    corpus. Resolve every unexplained shadow divergence; do not waive cases.
11. Enable MIG-06 only for one isolated company/agent, run mock and database
    conformance, governance/status, workspace, budget/cancel, disconnect,
    terminal replay, and legacy regression proofs, then disable new dispatch.
12. Add the package-local tracer/tutorial/evidence and run one safe local Codex
    task only after deterministic tests pass. Stop for mandatory Security and
    CTO implementation review before QA or wider opt-in.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--exact-files-that-may-change"></a>

#### Exact files that may change

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--package-owned-contract-implementation-tests-and-evidence"></a>

##### Package-owned contract, implementation, tests, and evidence

```text
packages/paperclip-runner/package.json
packages/paperclip-runner/src/index.ts
packages/paperclip-runner/src/contracts/control-plane-port.ts
packages/paperclip-runner/src/contracts/native-session-backend.ts
packages/paperclip-runner/src/contracts/types.ts
packages/paperclip-runner/src/mock-core/mock-control-plane-adapter.ts
packages/paperclip-runner/src/mock-core/mock-control-plane-adapter.test.ts
packages/paperclip-runner/src/backends/harness-driver-backend.ts              (new)
packages/paperclip-runner/src/backends/harness-driver-backend.test.ts         (new)
packages/paperclip-runner/src/conformance/control-plane-port.ts               (new)
packages/paperclip-runner/src/conformance/control-plane-port.test.ts          (new)
packages/paperclip-runner/src/cli/paperclip-adapter.ts                            (new)
packages/paperclip-runner/protocol/fixtures/standalone/*                         (new)
packages/paperclip-runner/docs/standalone-thin-paperclip-adapter.md              (new)
packages/paperclip-runner/docs/tutorials/standalone-thin-paperclip-adapter.md
packages/paperclip-runner/docs/tutorials/end-to-end.md
packages/paperclip-runner/docs/index.md
packages/paperclip-runner/docs/architecture.md
packages/paperclip-runner/.paperclip-local/log.md
```

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--paperclip-storage-adapter-finalizer-and-read-seam"></a>

##### Paperclip storage, adapter, finalizer, and read seam

```text
server/package.json
packages/adapter-utils/src/types.ts
packages/shared/src/types/instance.ts
packages/shared/src/types/native-finalization.ts                         (new)
packages/shared/src/validators/instance.ts
packages/shared/src/validators/native-finalization.ts                    (new)
packages/shared/src/constants.ts
packages/shared/src/feature-catalog.ts
packages/db/src/schema/heartbeat_runs.ts
packages/db/src/schema/heartbeat_run_events.ts
packages/db/src/schema/issues.ts
packages/db/src/schema/completion_contracts.ts                           (new)
packages/db/src/schema/native_run_results.ts                             (new)
packages/db/src/schema/native_run_finalizations.ts                       (new)
packages/db/src/schema/work_assessments.ts                               (new)
packages/db/src/schema/status_decisions.ts                               (new)
packages/db/src/schema/status_decision_effects.ts                        (new)
packages/db/src/schema/index.ts
packages/db/src/migrations/<generated>.sql
packages/db/src/migrations/meta/*                                        (generated only)
server/src/services/instance-settings.ts
server/src/services/heartbeat-run-events.ts                              (new)
server/src/services/native-runtime/runtime-mode.ts                       (new)
server/src/services/native-runtime/native-execution-input.ts             (new)
server/src/services/native-runtime/paperclip-control-plane-port.ts        (new)
server/src/services/native-runtime/native-session-runtime.ts              (new)
server/src/services/native-runtime/completion-contracts.ts                (new)
server/src/services/native-runtime/native-result-ingestion.ts             (new)
server/src/services/native-runtime/native-run-finalizer.ts                 (new)
server/src/services/native-runtime/evidence-classifier.ts                 (new)
server/src/services/native-runtime/work-assessments.ts                     (new)
server/src/services/native-runtime/status-arbiter.ts                       (new)
server/src/services/native-runtime/status-decision-committer.ts            (new)
server/src/services/native-runtime/native-interaction-bridge.ts            (new)
server/src/services/native-runtime/native-finalization-reconciler.ts       (new)
server/src/services/native-runtime/index.ts                                (new)
server/src/services/issue-thread-interactions.ts
server/src/services/issues.ts
server/src/services/heartbeat.ts
server/src/routes/issues.ts
server/src/routes/agents.ts
server/src/routes/openapi.ts
server/src/__tests__/native-runner-standalone.integration.test.ts             (new)
server/src/__tests__/heartbeat-native-runner-cancellation.test.ts         (new)
server/src/__tests__/heartbeat-run-event-sequencing.test.ts               (new)
server/src/__tests__/native-runner-input-boundary.test.ts                  (new)
server/src/__tests__/native-status-arbiter-corpus.test.ts                  (new)
server/src/__tests__/native-finalization-recovery.test.ts                  (new)
server/src/__tests__/native-finalization-migration.test.ts                 (new)
server/src/__tests__/legacy-finalization-regression.test.ts                (new)
```

No other file is pre-approved. The migration owns the universal
`status_version` increment (a database trigger on an actual status change), so
Standalone does not scatter versioning edits across unrelated writers. The native
committer calls transaction-aware existing issue, blocker, review, interaction,
recovery, wake, activity, and live-event entry points; if one of those files
must change to expose such an entry point, implementation pauses for an
allowlist amendment and CTO review. In particular, Standalone must not change a
concrete legacy adapter, approval authority, browser UI, workspace policy,
budget policy, or activity semantics merely to make the tracer pass.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--remediation-allowlist-amendment-2026-08-09"></a>

##### Remediation allowlist amendment (2026-08-09)

The implementation review found four seam-local paths whose names differed
from the provisional list above. They are added without expanding authority:

```text
packages/paperclip-runner/src/native-session-runtime.ts
packages/paperclip-runner/src/native-session-runtime.test.ts
packages/paperclip-runner/src/contracts/native-execution.ts
packages/paperclip-runner/src/contracts/native-execution.test.ts
packages/paperclip-runner/src/backends/codex-native-backend.ts
packages/paperclip-runner/spec/fixtures/status-authority-sdk.json
packages/adapter-utils/package.json
packages/shared/src/index.ts
packages/shared/src/types/index.ts
packages/shared/src/validators/index.ts
server/src/services/native-runtime/native-session-executor.ts
server/src/services/native-runtime/native-session-executor.test.ts
server/src/services/native-runtime/evidence-classifier.test.ts
server/src/services/native-runtime/paperclip-control-plane-port.test.ts
server/src/services/native-runtime/status-arbiter.test.ts
server/src/services/recovery/service.ts
packages/paperclip-runner/docs/design/standalone-thin-paperclip-adapter.md
```

The package runtime, closed native-input contract, and Codex backend files own
persisted provider-session recovery and construction. The adapter-utils
metadata declares the package dependency used by the approved native
finalization result type; the shared barrels only expose the already-reviewed
types and validators. The recovery service touch reuses the existing
source-scoped recovery action and wake path rather than creating new authority.
The corpus
edit moves two existing coverage labels between fixtures without changing any
fixture input or expected outcome, eliminating an unjoinable fixture. The server
executor files own only the run-scoped cancellation handle and coordinator
lease around that package runtime. The colocated port and arbiter tests exercise
the same approved database and pure-policy seams exposed through the named
`server/src/__tests__` matrix entry points. This amendment does not authorize
changes to a concrete legacy adapter, approval authority, UI, workspace policy,
budget policy, or runner/provider/session behavior outside the package.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--remediation-2-test-seam-amendment-2026-08-09"></a>

##### Remediation 2 test-seam amendment (2026-08-09)

The following already-listed files receive one provider-boundary test seam for
the persisted recovery proof:

```text
server/src/services/heartbeat.ts
server/src/services/native-runtime/native-session-executor.ts
server/src/__tests__/native-session-resumption.test.ts
server/src/__tests__/native-status-arbiter-corpus.test.ts
```

`heartbeatService` may receive an optional native-backend factory, and the
native session executor may receive the resulting `NativeSessionBackend`.
Production supplies neither option and therefore still constructs the
package-owned Codex backend exactly as before. The embedded-PostgreSQL test
uses this seam only at the external provider boundary; it still executes the
production orphan reaper, database lease claim, `executeRun`, package session
recovery, control-plane port, workspace barrier, evidence classifier, status
committer, finalizer, and terminal heartbeat projection. No package contract,
provider/session behavior, legacy adapter, approval authority, workspace
policy, or UI surface changes.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--remediation-3-production-policy-and-corpus-amendment-2026-08-09"></a>

##### Remediation 3 production-policy and corpus amendment (2026-08-09)

The following production files were already listed in the approved authority
seams above. This amendment explicitly permits corpus-conformance vocabulary
and return-shape corrections inside those seams; it grants no new authority:

```text
server/src/services/native-runtime/status-arbiter.ts
server/src/services/native-runtime/status-decision-committer.ts
server/src/services/native-runtime/native-run-finalizer.ts
server/src/services/native-runtime/native-interaction-bridge.ts
server/src/services/native-runtime/native-session-executor.ts
server/src/services/native-runtime/native-finalization-reconciler.ts
server/src/services/native-runtime/runtime-mode.ts
```

The arbiter remains the versioned server-owned policy boundary. The finalizer,
attention, cancellation, reconciliation, compatibility, and migration modules
expose trigger-specific production consumers of that policy. The committer
continues to materialize decisions and effects atomically through existing
issue, interaction, wake, recovery, and activity services. This amendment does
not authorize changes to package contracts, provider/session behavior, a
concrete legacy adapter, approval authority, workspace or budget policy, or UI.

The corpus test remains in its pre-approved matrix path. It creates a
fixture-specific database shape and dispatches the fixture to the responsible
production consumer. All eleven expected fields are derived from consumer
return values and persisted production rows: run status, status/preserve
action, reason, required and forbidden effects, live-path kind, claim
preservation, native-record behavior, decision count, maximum wake count, and
maximum notification count. A separate mutation check changes every expected
field for every fixture and must fail. Every one of the 70 matrix row IDs maps
to a named finalizer, terminal projection, attention, cancellation, committer,
reconciliation, compatibility, or migration consumer, and the row fails if
that consumer did not execute or returned different semantics. No hand-written
test policy table supplies observed outcomes and no row is satisfied by a
coverage-label join to a generic observation.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--remediation-4-live-consumer-and-effect-materialization-amendment-2026-08-09"></a>

##### Remediation 4 live-consumer and effect-materialization amendment (2026-08-09)

The fixture-keyed scenario arbiter is removed. Finalization now calls the same
fact-based arbiter as the heartbeat finalizer, while attention, cancellation,
reconciliation, compatibility, and migration decisions accept canonical facts
and each has a non-test production caller. The corpus constructs those durable
facts, invokes the production consumer, and uses that return plus persisted
issue, run, decision, interaction, wake, recovery, workspace-operation, and
contract rows as its observation.

`StatusDecisionCommitter` handles every `NativeStatusEffect` explicitly. Each
case creates or changes its named target before its delivered ledger row is
written. Reconciliation acknowledges a pending effect only after its existing
company- and issue-bound target is verified. An unknown effect or target type
throws inside the transaction, leaving the decision, effect ledger, issue
status/version, and finalization coordinator unchanged. Corpus replay calls the
committer twice and requires one decision identity and exactly one delivery
attempt per target; audit-only attention and replacement-turn paths likewise
assert their real target state.

The 52-fixture/70-row proof therefore depends on runtime-reachable consumer
returns and materialized state. Removing a production consumer invocation,
changing its facts or decision, suppressing its target mutation, duplicating a
delivery, or restoring a synthetic `issue_checkout` fallback fails the focused
database gate.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--remediation-5-live-entrypoint-proof-amendment-2026-08-09"></a>

##### Remediation 5 live-entrypoint proof amendment (2026-08-09)

The remediation stays within the approved server authority seams and adds one
owning workspace service:

```text
server/src/services/heartbeat.ts
server/src/services/native-runtime/native-session-executor.ts
server/src/services/native-runtime/native-interaction-bridge.ts
server/src/services/native-runtime/native-finalization-reconciler.ts
server/src/services/native-runtime/native-workspace-finalizer.ts
server/src/services/native-runtime/status-decision-committer.ts
server/src/services/native-runtime/runtime-mode.ts
server/src/__tests__/native-status-arbiter-corpus.test.ts
```

Policy resolvers remain pure and may be tested directly, but their return value
is not operational proof. Cancellation fixtures enter through
`cancelNativeSession`, which commits the decision or an explicit audit-only
replacement-turn outcome. Attention fixtures enter through
the persisted accepted-result ingress, which calls `routeNativeAttention`
internally, resolves a same-company eligible delegate, and uses the
company-scoped issue service. REC-04/06/07/08 fixtures enter through
`reconcileNativeFinalizations`; REC-04 invokes the workspace operation recorder
and observes the actual finalizer result. REC-06/07/08 reclassify the persisted
result and contract into a new append-only assessment before an explicitly
authorized superseding commit; REC-07 cannot be selected by an unrelated work
product. MIG-08 uses the instance-global flag through the production heartbeat selector:
persisted native mode wins for an active run and a fresh unresolved run selects
legacy while the agent profile remains unchanged.

`resolveNativeFinalizerStatus`, `resolveNativeAttentionStatus`,
`resolveNativeCancellationStatus`, `resolveNativeReconciliationStatus`, the
compatibility/migration resolvers, and their read models are policy evidence
only when called directly. A fixture claiming an operational effect must also
contain the named live-entrypoint receipt and the owning service's durable
target. Pending-effect replay remains acknowledgement-only and is restricted
to the original company, issue, decision, and still-existing target. Negative
tests deliberately remove each live entrypoint/action and the replay target;
the mapped fixture fails even though the corresponding pure resolver still
returns its expected label.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--remediation-6-persisted-attention-and-global-kill-switch-amendment-2026-08-09"></a>

##### Remediation 6 persisted-attention and global-kill-switch amendment (2026-08-09)

Accepted native attention now enters through the runtime finalization call
graph, not through a corpus-owned call to `routeNativeAttention`:

```text
PaperclipControlPlanePort.completeRun
  -> native_run_results (accepted immutable package result)
  -> finalizeNativeRun
  -> routePersistedNativeResultAttention
  -> recordNativeAttentionAssessment
  -> routeNativeAttention
  -> StatusDecisionCommitter
  -> issueService / issueThreadInteractionService / recovery + activity owners
```

The persisted-result ingress derives company, issue, run, agent, result, and
contract identity from database bindings. A same-company eligible delegate is
materialized by `issueService`; a human-authority request is materialized as a
typed issue-thread interaction; an explicit cross-company target is rejected
into an immutable decision, recovery action, failed native finalization, and
activity receipt. The corpus mutates the accepted result row and calls
`finalizeNativeRun`, which owns the persisted-result ingress. The database
integration test starts one layer earlier at
`PaperclipControlPlanePort.completeRun` and then calls the same production
finalizer. `routePersistedNativeResultAttention` and `routeNativeAttention`
remain internal helpers and are no longer accepted as the operational proof.

Audit-only duplicate and stale requests are a terminal success even though
they intentionally create no status decision. The finalizer accepts that shape
only when every request has an `attention_duplicate_suppressed` receipt bound
to the exact durable interaction target. It commits the coordinator with a null
decision, projects the successful heartbeat, and preserves issue status and
version. A committed zero-decision coordinator is replayable only while those
durable receipts remain present; replay does not update the named interaction a
second time. Missing or cross-company interaction bindings fail closed into
named finalization recovery.

MIG-08 now represents the actual instance-global transition. The production
heartbeat selector reads the persisted mode first: an already-selected native
run remains native and can finish or reconcile from its coordinator after
`experimental.enableNativeRunner` turns off. A fresh `paperclip_runner` start
is rejected with `paperclip_runner_rollout_disabled`; direct adapters remain on
their existing legacy paths and are never selected into native execution by an
old runtime profile. The agent configuration is not rewritten, and no second
rollback control is persisted. Re-enabling the instance flag therefore restores
normal fresh-run selection without an operator profile repair.

Sabotage changes the production inputs rather than the policy labels: removing
the persisted-result ingress breaks the attention fixtures, and changing the
global flag input from off to on breaks MIG-08 while
`resolveNativeAttentionStatus` and `resolveNativeMigrationStatus` continue to
return their pure labels. The full recovery test observes both durable
outcomes: the original native rows reach committed terminal state and the
fresh runner start is rejected before creating native result/finalization rows.

This amendment does not add an attention UI, a public native-attention route,
external-system execution, credential delegation, or auto-approval. The Codex
v1 structured-output surface still emits the compact `kind`/`summary` form;
the canonical PRP result can carry richer target metadata, which the server
validates as untrusted routing hints. Richer provider authoring UX and
additional resolver kinds remain deferred.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--remediation-7-authoritative-exact-file-reconciliation-2026-08-09"></a>

##### Remediation 7 authoritative exact-file reconciliation (2026-08-09)

The provisional list and seam amendments above remain the decision history.
For final diff auditing, their authoritative union is the following exact
89-file allowlist. It matches the Standalone branch diff from the parent of the
authorization commit through this remediation, including the package README,
the Section 18.13 checker, package/runtime tests, `canonical.ts`, and
`runtime-mode.test.ts`. No file outside this list is authorized as Standalone work.

```text
packages/adapter-utils/package.json
packages/adapter-utils/src/types.ts
packages/db/src/migrations/0211_famous_guardsmen.sql
packages/db/src/migrations/meta/0211_snapshot.json
packages/db/src/migrations/meta/_journal.json
packages/db/src/schema/completion_contracts.ts
packages/db/src/schema/heartbeat_run_events.ts
packages/db/src/schema/heartbeat_runs.ts
packages/db/src/schema/index.ts
packages/db/src/schema/issues.ts
packages/db/src/schema/native_run_finalizations.ts
packages/db/src/schema/native_run_results.ts
packages/db/src/schema/status_decision_effects.ts
packages/db/src/schema/status_decisions.ts
packages/db/src/schema/work_assessments.ts
packages/paperclip-runner/README.md
packages/paperclip-runner/docs/design/standalone-thin-paperclip-adapter.md
packages/paperclip-runner/docs/index.md
packages/paperclip-runner/docs/standalone-thin-paperclip-adapter.md
packages/paperclip-runner/docs/tutorials/standalone-thin-paperclip-adapter.md
packages/paperclip-runner/.paperclip-local/log.md
packages/paperclip-runner/package.json
packages/paperclip-runner/spec/fixtures/status-authority-sdk.json
packages/paperclip-runner/src/backends/codex-native-backend.ts
packages/paperclip-runner/src/backends/harness-driver-backend.test.ts
packages/paperclip-runner/src/backends/harness-driver-backend.ts
packages/paperclip-runner/src/cli/standalone-paperclip.ts
packages/paperclip-runner/src/conformance/control-plane-port.test.ts
packages/paperclip-runner/src/conformance/control-plane-port.ts
packages/paperclip-runner/src/contracts/control-plane-port.ts
packages/paperclip-runner/src/contracts/native-execution.test.ts
packages/paperclip-runner/src/contracts/native-execution.ts
packages/paperclip-runner/src/contracts/native-session-backend.ts
packages/paperclip-runner/src/index.ts
packages/paperclip-runner/src/mock-core/mock-control-plane-adapter.ts
packages/paperclip-runner/src/native-session-runtime.test.ts
packages/paperclip-runner/src/native-session-runtime.ts
packages/shared/src/feature-catalog.ts
packages/shared/src/index.ts
packages/shared/src/types/index.ts
packages/shared/src/types/instance.ts
packages/shared/src/types/native-finalization.ts
packages/shared/src/validators/index.ts
packages/shared/src/validators/instance.ts
packages/shared/src/validators/native-finalization.ts
scripts/check-runner-sdk-spec.mjs
server/package.json
server/src/__tests__/heartbeat-native-runner-cancellation.test.ts
server/src/__tests__/heartbeat-run-event-sequencing.test.ts
server/src/__tests__/legacy-finalization-regression.test.ts
server/src/__tests__/native-finalization-migration.test.ts
server/src/__tests__/native-finalization-recovery.test.ts
server/src/__tests__/native-interaction-bridge.test.ts
server/src/__tests__/native-runner-input-boundary.test.ts
server/src/__tests__/native-runner-standalone.integration.test.ts
server/src/__tests__/native-session-resumption.test.ts
server/src/__tests__/native-status-arbiter-corpus.test.ts
server/src/services/heartbeat-run-events.ts
server/src/services/heartbeat.ts
server/src/services/instance-settings.ts
server/src/services/issues.ts
server/src/services/native-runtime/canonical.ts
server/src/services/native-runtime/completion-contracts.ts
server/src/services/native-runtime/evidence-classifier.test.ts
server/src/services/native-runtime/evidence-classifier.ts
server/src/services/native-runtime/index.ts
server/src/services/native-runtime/native-execution-input.ts
server/src/services/native-runtime/native-finalization-reconciler.ts
server/src/services/native-runtime/native-interaction-bridge.ts
server/src/services/native-runtime/native-result-ingestion.ts
server/src/services/native-runtime/native-run-finalizer.ts
server/src/services/native-runtime/native-session-executor.test.ts
server/src/services/native-runtime/native-session-executor.ts
server/src/services/native-runtime/native-workspace-finalizer.ts
server/src/services/native-runtime/paperclip-control-plane-port.test.ts
server/src/services/native-runtime/paperclip-control-plane-port.ts
server/src/services/native-runtime/runtime-mode.test.ts
server/src/services/native-runtime/runtime-mode.ts
server/src/services/native-runtime/status-arbiter.test.ts
server/src/services/native-runtime/status-arbiter.ts
server/src/services/native-runtime/status-decision-committer.ts
server/src/services/native-runtime/work-assessments.ts
server/src/services/recovery/service.ts
```

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--commands-the-implementation-must-make-runnable"></a>

#### Commands the implementation must make runnable

These commands are the acceptance contract for the implementation issue. They
do not exist yet in this design-only task.

Deterministic package/mock proof:

```sh
pnpm check:runner-sdk-spec

pnpm --filter @paperclipai/paperclip-runner exec vitest run \
  src/conformance/control-plane-port.test.ts \
  src/backends/harness-driver-backend.test.ts

pnpm --filter @paperclipai/paperclip-runner trace:standalone -- \
  --target mock --scenario happy-path
```

First real Paperclip tracer and inspection (against an isolated local dev
instance with the five `PAPERCLIP_*` identifiers/auth variables already set):

```sh
pnpm --filter @paperclipai/paperclip-runner trace:standalone -- \
  --target paperclip --scenario happy-path

PAPERCLIP_API_BASE="${PAPERCLIP_API_URL%/}"
PAPERCLIP_API_BASE="${PAPERCLIP_API_BASE%/api}"
curl -fsS \
  -H "Authorization: Bearer $PAPERCLIP_API_KEY" \
  "$PAPERCLIP_API_BASE/api/heartbeat-runs/$PAPERCLIP_RUN_ID/events?after=0&limit=200" \
  | jq '[.[] | select(.sourceEventId != null)] | {count: length, events: map({sourceSeq, sourceEventId, eventType})}'
```

Targeted real integration proof:

```sh
pnpm --filter @paperclipai/server exec vitest run \
  src/__tests__/native-runner-standalone.integration.test.ts \
  src/services/native-runtime/runtime-mode.test.ts \
  src/__tests__/heartbeat-native-runner-cancellation.test.ts \
  src/__tests__/heartbeat-run-event-sequencing.test.ts \
  src/__tests__/native-runner-input-boundary.test.ts \
  src/services/native-runtime/paperclip-control-plane-port.test.ts \
  src/services/native-runtime/evidence-classifier.test.ts \
  src/__tests__/native-status-arbiter-corpus.test.ts \
  src/__tests__/native-finalization-recovery.test.ts \
  src/__tests__/native-finalization-migration.test.ts \
  src/__tests__/legacy-finalization-regression.test.ts

pnpm --filter @paperclipai/server exec vitest run \
  src/__tests__/heartbeat-run-event-sequencing.test.ts \
  -t "serializes concurrent lifecycle cancel native and log writers"

pnpm --filter @paperclipai/server exec vitest run \
  src/__tests__/native-status-arbiter-corpus.test.ts \
  -t "executes all 52 fixtures in their production consumers"
```

Legacy fallback proof after disabling the flag:

```sh
pnpm --filter @paperclipai/paperclip-runner trace:standalone -- \
  --target paperclip --scenario legacy-fallback

pnpm --filter @paperclipai/server exec vitest run \
  src/__tests__/native-runner-standalone.integration.test.ts \
  -t "uses the unchanged legacy path when the kill switch is off"
```

The tracer must print a stable JSON summary containing `resolvedMode`,
`runtimeModeResolverVersion`, `runStatus`, `reportedWorkDisposition`,
`nativeResultId`, `nativeResultSha256`, `finalizationPhase`, `assessmentId`,
`decisionId`, `authoritativeDecision`, `issueStatusBefore`, `issueStatusAfter`,
`statusVersionBefore`, `statusVersionAfter`, `nativeEventCount`,
`highestContiguousSourceSeq`, `nextEventSeq`, `workspaceFinalizeStatus`, and
`legacyAdapterInvocationCount`. It must never print a bearer token, credential
binding value, wake payload, skill instruction, raw environment, or private
host path.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--tutorial-outline"></a>

#### Tutorial outline

The implementation fills in the package-local
[Standalone tutorial](../tutorials/REFERENCE.md#source-packages-paperclip-runner-docs-tutorials-standalone-thin-paperclip-adapter) with:

1. prerequisites and an isolated local instance;
2. mock conformance first;
3. flag and one-agent opt-in;
4. one safe local native task;
5. canonical event replay, persisted mode/result, and coordinator inspection;
6. Section 18 assessment/decision/effect and `status_version` inspection;
7. cancellation, concurrent append, disconnect recovery, and workspace-first
   finalization checks;
8. explicit credential-boundary canary proof;
9. kill-switch disablement while persisted native recovery still succeeds;
10. a new legacy task proving fallback and zero native rows;
11. cleanup and expected stable summaries.

No production credentials or destructive cleanup command belongs in the
tutorial.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--acceptance-evidence"></a>

#### Acceptance evidence

The package verification run records the git revision, migration revision,
exact commands and exit codes, flag/profile scope, and these redacted machine
artifacts:

- one Section 18.13 result per `{corpusRevision, gitRevision, fixtureId,
  consumer}` with observed digests and semantic row/effect counts;
- migration before/after counts, repaired duplicate event IDs, per-run
  `next_event_seq`, and unique-constraint verification on production-shaped
  legacy data;
- concurrent-writer attempt order plus final canonical event order and the
  byte-equivalent replay snapshot after a simulated restart;
- typed-input canary inventory and negative package/model/event/result/log/
  digest observations (names of forbidden categories, never secret values);
- terminal replay/recovery snapshots before ACK, after ACK, after disconnect,
  with the flag disabled, and after reconciliation;
- one safe real Codex trace showing workspace finalize, preserved claim,
  assessment, applied server decision/effects, and zero legacy invocation;
- one new post-kill-switch legacy trace with byte-equivalent legacy projection
  and zero native contract/result/finalization/decision rows.

The evidence index must call out any expected shadow divergence by fixture ID.
An unexplained divergence, missing consumer result, duplicate semantic effect,
credential-canary hit, or unjoinable aggregate “suite passed” result blocks the
implementation handoff.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--browser-ui-decision"></a>

#### Browser UI decision

No browser component changes are required for the Standalone tracer. The Section
18 company-authorized read models/routes for completion contracts, native
finalization, assessments/decisions, and compact run/issue summaries plus the
package tracer provide inspectable evidence. The flag is server/API-only and
default off. Rendering those read models in the board UI remains bound to the
separately approved Section 18.12 operator UX gate.

<a name="source-packages-paperclip-runner-docs-design-standalone-thin-paperclip-adapter--approval-questions"></a>

#### Approval questions

The CTO can approve or reject this record by deciding these five points:

1. Is the one-way package dependency and single heartbeat branch narrow enough?
2. Is the default-off instance flag plus per-agent opt-in an acceptable first
   rollout and kill-switch contract?
3. Is extending `heartbeat_run_events` with the shared per-run allocator and
   unique canonical sequence preferable to a second event store?
4. Does the restored Section 18 native finalizer/arbitration scope, including
   the MIG-04/MIG-05 shadow stages and MIG-06 internal application proof,
   satisfy the normative Standalone gate?
5. Are the allowed files, conformance matrix, and exact tracer/fallback commands
   sufficient to begin implementation?
