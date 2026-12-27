---
name: dcc-research-prompts
description: >-
  Design optimized Stage 1/2 external-agent research prompts and ingest Stage 2
  PDF/YAML outputs into validated crawler-research/v1 ledgers and raw floor data.
  Use when creating new Dungeon Crawler Carl research prompts, planning a canon
  audit, or ingesting Stage 2 research output into data/raw/.
---

# DCC External Research Prompt & Ingestion Runbook

Use this skill whenever authoring prompts for an external research agent or
ingesting Stage 2 YAML outputs into `data/raw/research/` and `data/raw/floors/`.

## 1. Prompt Architecture (Always Two-Stage)

- **Stage 1 (`docs/research/prompts/<topic>-stage-1.md`):** Evidence-rich Markdown
  report only. No YAML/JSON, no CCI runtime IDs, no UI design.
  - Explicitly state the external agent **does not have physical book access** and
    list reputable online sources (including `https://spoilerfreecarl.com/book-1/recap/`,
    DCC Fandom Wiki, DCC Database, Bookworm AI Wiki, A Book Lover's Digest, Parapith).
  - Match the **floor horizon** to the canon mechanic's natural lifecycle (e.g.,
    Floors 1–3 for authored runtime retro-audits; Floors 1–7 for the full first
    sponsorship cycle) and explicitly bar spoilers beyond the upper floor cap.
  - **Retro-audits of already-authored floors:** Generate a deterministic
    `eventId`-keyed manifest first (modeled on
    `scripts/generate-notification-audit-manifest.mjs`) split into Bucket A
    (existing flagged events), Bucket B (unflagged candidates), and Bucket C
    (open discovery). Never send a blank-slate prompt for an existing-floor audit.
- **Stage 2 (`docs/research/prompts/<topic>-stage-2.md`):** Zero browsing; pure
  extraction from Stage 1 into one `crawler-research/v1` YAML block per floor.
  - Pin exact schema enums from `app/domain/schema/research-claim.schema.json`:
    - `evidence[].relationship`: `supports | corroborates | contradicts | context`
      (never `qualifies`).
    - `domain`: `pet | crawler | inventory | equipment | quest | party | broadcast | achievement | skills | magic | floor-system | other`.
    - `kind`: `event | observation | state`.
  - **No self-referencing contradictions:** `contradictions[].claimId` must never
    equal the claim's own `id`; record single-claim source nuances in `evidence[].note`.
  - **Verbatim URLs mandatory:** Every `sources[].url` must be copied verbatim from
    Stage 1 (never guessed, shortened to a homepage, or fabricated).

## 2. Attribution, Causation, and Notification Best Practices

Require every Stage 1 report and Stage 2 `claim.detail` to separate these three
axes explicitly:

### Attribution (Never conflate recipient, holder, and witness)
- Tag `recipient` / `owner` (`carl | donut | katia | party | other:<name>`),
  `inventoryHolder` (who physically holds an item/box — never place Donut's
  personal box in Carl's inventory), and `witness` (hearing about a rival's box
  or achievement does not make Carl the recipient).
- Verify attribution against canon chronology rather than trusting stale summary
  prose (e.g., Carl unlocked `Trailblazing Crazy Cat Lady` before Donut became a
  crawler).

### Causation & Lifecycle Separation
- Always capture `triggeredBy` (`achievement | quest | sponsor | fan-vote | system-rule`
  + exact name) in research `claim.detail` for provenance on every reward, box,
  entitlement, skill, or spell claim. During raw floor curation, populate
  `causationId` on achievement-awarded boxes pointing to their preceding
  `AchievementUnlocked` event (`deriveAwardHistory` currently requires an
  `AchievementUnlocked` target to surface a box in `INVENTORY → AWARDS / BOXES`);
  keep quest, sponsor, fan-vote, and system-rule triggers in research provenance
  unless `deriveAwardHistory` is explicitly broadened to support them.
- Keep **award**, **temporal lock / unlock**, **opening (`ItemDiscarded` with
  `reason: "opened"`)**, and **contents (`ItemAcquired`)** as distinct atomic
  claims with their own chapter anchors — never collapse a Ch. 13 locked box award
  into its Ch. 17 opening.
- Keep **secret/proxy occurrence** separate from **Carl's discovery/revelation**
  with separate chapter anchors.

### Notification Associations (Issue #323 Standard)
- Classify every event claim using the exact 5-way delivery rubric:
  1. `delivered-hud-notice` (requires `kind`, `severity`, and sourced verbatim
     text or `verbatim_notice_text_unrecorded` in `unknowns`)
  2. `viewer-broadcast` (belongs to `#322` Broadcast/Ratings)
  3. `personal-message-127` (Party Chat, external crawler chat, 1:1 admin/PR chat,
     or one-way sponsor notes — belongs to `#127` Messages)
  4. `non-carl-recipient` (Donut-only or other-crawler notice)
  5. `timeline-event-only-unestablished` (preserve Timeline event; omit
     `notificationDelivery`)
- **Strict event-level backing:** Only set `notificationDelivery: { delivered: true }`
  when that exact event's cited evidence establishes HUD delivery to Carl. Never
  borrow delivery evidence across chapters or override a prior notification audit
  without notification-specific evidence.
- Keep achievement popups and separate box/entitlement transitions distinct.

## 3. Stage 2 PDF-to-YAML Ingestion Checklist

1. Extract uploaded PDFs with `pdftotext -layout`.
2. Unwrap soft-wrapped lines using trailing `\u200b` real-newline markers, normalize
   odd leading indentation spaces (`n % 2 === 1 -> n - 1`), and strip spaces
   inserted inside `url: https://...` lines.
3. Validate every floor ledger immediately via `loadResearchClaimDocument` and
   every authored-floor modeling-decision file via `loadModelingDecisionDocument`,
   `validateSemanticModelingDecisions`, and `validateTraceCompleteness`.
4. After raw floor curation, run `npm run generate:fixture`, update baseline
   hashes in `tests/unit/compiler-equivalence.test.mjs` if Floors 1–2 changed,
   and run `npm run test:screenshots && npm run verify && npm run test:e2e && npm run verify:maritime`.
