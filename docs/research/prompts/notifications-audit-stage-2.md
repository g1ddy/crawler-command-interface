# Stage 2 Extraction — Notifications Delivery Audit (Issue #323, Floors 1–3)

## Purpose

Convert the supplied Stage 1 Notifications Delivery Audit report (and any explicitly supplied supplemental evidence notes) into source-backed `crawler-research/v1` YAML claim ledgers for **Issue #323** (*“Audit notifications against notices actually delivered to Carl”*).

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** (`floor: 1`, `floor: 2`, `floor: 3` — omit any floor with zero supported claims).

This is structured evidence extraction, not CCI runtime code editing.

## Extraction Rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 audit report and any explicitly supplied supplemental evidence notes. Do not browse the web or fill gaps from outside knowledge.
2. **Preserve 1:1 `eventId` anchoring:**
   - For every audited Bucket A or Bucket B item from Stage 1, include the exact `eventId` at the start of `claim.detail` in the form `eventId: <id> | disposition: <5-way disposition> | action: <retain|remove|correct|add_delivery|omit>` so downstream `#323` reconciliation is 100% deterministic.
   - For Bucket C discoveries (missing System/Admin notices not yet in `events.json`), use `eventId: NEW | disposition: delivered-hud-notice | action: add_new_event`.
3. **Preserve notification metadata explicitly in `claim.detail`:**
   - Whenever `disposition` is `delivered-hud-notice`, record `kind: <achievement|progression|skill|quest|reward|system|floor> | severity: <info|success|warning|critical>` and either the sourced verbatim `title` / `message` or `verbatimText: unrecorded`.
   - Whenever `disposition` is `timeline-event-only-unestablished`, add `notification_delivery_unestablished` to `unknowns`.
   - Whenever `disposition` is `delivered-hud-notice` without sourced verbatim text, add `verbatim_notice_text_unrecorded` to `unknowns`.
4. **Verbatim online URLs mandatory:** Preserve exact source titles, URLs, source kinds/trust, locators, and qualifications supplied by Stage 1. Every emitted `sources` entry must include an exact, accessible URL copied unchanged from Stage 1 — never use guessed URLs, generic homepages, `example.com`, or fabricated book-only records. If a claim lacks an accessible URL-backed source in Stage 1, omit it from the YAML ledger.
5. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) independent of evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`).
6. **Keep domains and boundaries strict:**
   - Never classify `#127` personal/chat messages (`personal-message-127`), viewer-only broadcasts (`viewer-broadcast`), or Donut-only notices (`non-carl-recipient`) as `delivered-hud-notice` for Carl.
   - Never merge an achievement popup and a separate box/item reward event into a single delivery claim if Stage 1 audited them separately.
7. **No self-referencing contradictions:** In `contradictions[]`, never reference a claim's own `id` (`claimId` must always point to a *different* claim ID). If a single claim has a nuance or source discrepancy note, record it in `evidence[].note` instead.
8. **Strict schema compliance:** Use only fields and enum values defined in `app/domain/schema/research-claim.schema.json`:
   - Valid `domain` values: `achievement`, `crawler`, `inventory`, `equipment`, `quest`, `party`, `pet`, `broadcast`, `skills`, `magic`, `floor-system`, `other`.
   - Valid `kind` values: `event`, `observation`, `state`.
   - Place `unknowns`, `dependencies`, and `contradictions` at the claim-record level alongside `claim` and `evidence`.
9. **Audit before returning:** Verify that every `evidence[].sourceId` matches an entry in that floor's `sources` array, every `sources[].url` matches Stage 1 verbatim, and every Bucket A `eventId` from Stage 1 is accounted for.

## YAML Contract

The repository schema (`app/domain/schema/research-claim.schema.json`) is authoritative. Emit one YAML code block per floor (`floor: 1`, `floor: 2`, `floor: 3`), labeled with a brief floor heading (e.g., `### Floor 1`, `### Floor 2`, `### Floor 3`) and no other prose:

```yaml
schemaVersion: crawler-research/v1
storyId: dcc
floor: 1
sources:
  - id: src-spoilerfreecarl-book1-recap
    kind: fan-compendium
    trust: corroborating
    title: Book 1 Recap — Spoiler-Free Carl
    url: https://spoilerfreecarl.com/book-1/recap/
claims:
  - id: F1-NOTIF-001
    domain: achievement
    kind: event
    claim:
      summary: The Dungeon AI delivers an explicit achievement notification to Carl for New Achievement! Loner.
      detail: "eventId: evt-f1-achievement-loner | disposition: delivered-hud-notice | action: retain | kind: achievement | severity: success | verbatimText: unrecorded | Source explicitly describes the AI announcing the Loner achievement to Carl."
    evidence:
      - sourceId: src-spoilerfreecarl-book1-recap
        locator:
          book: 1
          section: First Floor Recap
        relationship: supports
        confidence: corroborated
    unknowns:
      - verbatim_notice_text_unrecorded
  - id: F1-NOTIF-002
    domain: crawler
    kind: event
    claim:
      summary: Carl reaches Level 2 on Floor 1, but online sources do not explicitly establish a delivered HUD popup text.
      detail: "eventId: evt-f1-level-2 | disposition: timeline-event-only-unestablished | action: remove | Underlying level progression remains valid in Timeline; HUD notification delivery is not explicitly attested."
    evidence:
      - sourceId: src-spoilerfreecarl-book1-recap
        locator:
          book: 1
          section: First Floor Recap
        relationship: qualifies
        confidence: corroborated
    unknowns:
      - notification_delivery_unestablished
```

Use stable per-floor claim IDs: `F1-NOTIF-001`, `F2-NOTIF-001`, `F3-NOTIF-001`. Output only the per-floor headings and YAML code blocks.
