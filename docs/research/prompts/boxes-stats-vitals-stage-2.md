# Stage 2 Extraction — Reward Boxes, Opening Causation & Crawler Stats/Vitals (Books 1–5 / Floors 1–7)

## Purpose

Convert the supplied Stage 1 Reward Boxes, Opening Causation & Crawler Stats/Vitals research report (and any explicitly supplied supplemental notes) into source-backed `crawler-research/v1` YAML claim ledgers for **Issue #350**.

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (`floor: 1` through `floor: 7` — omit any floor with zero supported claims).

This is structured evidence extraction, not CCI runtime modeling or semantic validation.

## Extraction rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & strict concept tagging:** Keep each claim narrow and independently testable. Prefix every `claim.detail` with an explicit concept tag:
   - `concept: box-award` (reward box awarded — distinct from lock/unlock, opening, and contents)
   - `concept: box-lock-unlock` (temporal lock imposed or expiring, or box vetoed/revoked)
   - `concept: box-opening` (box opened by its holder)
   - `concept: box-contents` (specific items, gold, potions, skills, or spells obtained from opening a box)
   - `concept: crawler-level` (explicitly stated level-up or level snapshot)
   - `concept: crawler-stats` (explicitly stated STR/DEX/CON/INT/CHA, stat bonus, or available stat points)
   - `concept: crawler-vitals` (explicitly stated HP/Max HP, Mana/Max Mana, Stamina/Max Stamina, or XP)
3. **Attribution & causation provenance on every box claim:**
   - Explicitly record `recipient: <carl|donut|katia|party|other:...>` and `inventoryHolder: <carl|donut|katia|party|none-vetoed|unknown>` in `claim.detail`.
   - Explicitly record `triggeredBy: <achievement|quest|sponsor|fan-vote|system-rule|boss-kill>:<exact name>` in `claim.detail` for provenance on every `box-award` claim. (Do not invent CCI runtime `causationId` strings — downstream curation maps achievement-linked boxes to `AchievementUnlocked` `causationId` and keeps non-achievement triggers in provenance.)
4. **Never collapse box lifecycle stages:** Award, temporal lock/unlock, opening, and contents MUST be emitted as separate atomic claims with their own chapter anchors.
5. **Strict numeric fidelity for stats/vitals:** Never calculate, interpolate, or invent unstated stat totals, HP, Mana, or Stamina. Record exact stated numbers (distinguishing base vs. gear-modified when stated) or explicit bounds (`>20`) only.
6. **Verbatim online URLs mandatory:** Preserve exact source titles, URLs, source kinds/trust, locators, and qualifications supplied by Stage 1. Every emitted `sources` entry must include an exact, accessible URL copied unchanged from Stage 1 — never use guessed URLs, generic homepages, `example.com`, or fabricated book-only records. Omit any claim lacking a URL-backed source in Stage 1.
7. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) independent of evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`).
8. **Preserve `#323` 5-way delivery classification:** In `claim.detail`, record `delivery: <delivered-hud-notice|viewer-broadcast|personal-message-127|non-carl-recipient|timeline-event-only-unestablished>`.
   - If `delivery: delivered-hud-notice`, also note `kind: <achievement|progression|skill|quest|reward|system|floor> | severity: <info|success|warning|critical>` and either sourced verbatim text or add `verbatim_notice_text_unrecorded` to `unknowns`.
   - If `delivery: timeline-event-only-unestablished`, add `notification_delivery_unestablished` to `unknowns`.
9. **No self-referencing contradictions:** In `contradictions[]`, never reference a claim's own `id` (`claimId` must always point to a *different* claim ID). Record single-claim source nuances in `evidence[].note` instead.
10. **No CCI runtime authoring:** Do not invent CCI runtime event types, `causationId` strings, schema changes, or UI components.
11. **Strict schema compliance:** Use only fields and enum values defined in `app/domain/schema/research-claim.schema.json`:
    - Valid `domain` values: `inventory`, `achievement`, `quest`, `crawler`, `pet`, `other`.
    - Valid `kind` values: `event`, `observation`, `state`.
    - Valid `evidence[].relationship` values: `supports`, `corroborates`, `contradicts`, `context` (never `qualifies`).
    - Place `unknowns`, `dependencies`, and `contradictions` at the claim-record level alongside `claim` and `evidence`.
12. **Audit before returning:** Verify that every `evidence[].sourceId` matches an entry in that floor's `sources` array, and every `sources[].url` matches Stage 1 verbatim.

## YAML contract

The repository schema (`app/domain/schema/research-claim.schema.json`) is authoritative. Emit one YAML code block per floor (`floor: 1` through `floor: 7`), labeled with a brief floor heading (e.g., `### Floor 1`, `### Floor 3`) and no other prose:

```yaml
schemaVersion: crawler-research/v1
storyId: dcc
floor: 1
sources:
  - id: src-fandom-f1-achievements
    kind: wiki
    trust: corroborating
    title: Floor 1 Achievements | Dungeon Crawler Carl Wiki
    url: https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements
claims:
  - id: F1-BOX-001
    domain: inventory
    kind: event
    claim:
      summary: Carl is awarded a Legendary Pet Box upon unlocking Trailblazing Crazy Cat Lady on Floor 1.
      detail: "concept: box-award | recipient: carl | inventoryHolder: carl | boxName: Legendary Pet Box | triggeredBy: achievement:Trailblazing Crazy Cat Lady | delivery: delivered-hud-notice | kind: reward | severity: success | verbatimText: unrecorded | Awarded on dungeon entry for being the first crawler to enter with a cat."
    evidence:
      - sourceId: src-fandom-f1-achievements
        locator:
          book: 1
          chapter: 2
          section: Entry Achievements
        relationship: supports
        confidence: corroborated
    unknowns:
      - verbatim_notice_text_unrecorded
```

Use stable per-floor claim IDs: `F{n}-BOX-001` (box award / lock / opening / contents), `F{n}-STAT-001` (level / attributes / stat points), and `F{n}-VIT-001` (HP / Mana / Stamina / XP). Output only the per-floor headings and YAML code blocks.
