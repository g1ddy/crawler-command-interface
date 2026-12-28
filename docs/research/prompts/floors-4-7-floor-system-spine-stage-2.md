# Stage 2 Extraction — Floor System, Rules, Countdowns & Narrative Spine (Books 3–5 / Floors 4–7)

## Purpose

Convert the supplied Stage 1 Floor System, Rules, Countdowns & Narrative Spine research report (and any explicitly supplied supplemental notes) into source-backed `crawler-research/v1` YAML claim ledgers for **Issue #354**.

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (`floor: 4` through `floor: 7` — omit any floor with zero supported claims).

This is structured evidence extraction, not CCI runtime modeling or semantic validation.

## Extraction rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & strict concept tagging:** Keep each claim narrow and independently testable. Prefix every `claim.detail` with an explicit concept tag:
   - `concept: floor-boundary` (floor arrival/entry, canonical floor title, stairwell unlock, or stairwell descent to the next floor)
   - `concept: floor-rule` (floor-specific structural rule, biome/zone mechanic, hunter/masquerade rule, or floor-breaking exploit)
   - `concept: collapse-countdown` (initial floor duration, mid-floor remaining-time checkpoint, phase break, or timer acceleration)
   - `concept: floor-population` (exact or bounded surviving crawler population count at floor entry, mid-floor checkpoint, or exit)
   - `concept: narrative-anchor` (major chronological chapter milestone, zone transition, or boss/faction encounter anchor)
3. **Structured telemetry & chronology in `claim.detail`:**
   - For `collapse-countdown`, explicitly include `remaining: <exact duration or bounded range>` and `precision: <exact|approximate|bounded>`.
   - For `floor-population`, explicitly include `survivingCrawlers: <integer or range>` and `precision: <exact|approximate|bounded>`.
   - For `floor-boundary` and `narrative-anchor`, explicitly include `book: <3|4|5>` and `chapter: <number or unstated>` in `claim.detail`; in `evidence[].locator`, include `book` and a positive integer `chapter` only when known (omit `chapter` from `evidence[].locator` when unknown).
4. **Keep transitions atomic:** Never merge floor entry, rule announcement, countdown reading, population reading, and stairwell descent into a single claim — emit separate claims with their own chapter anchors.
5. **Verbatim online URLs mandatory:** Preserve exact source titles, URLs, source kinds/trust, locators, and qualifications supplied by Stage 1. Every emitted `sources` entry must include an exact, accessible URL copied unchanged from Stage 1 — never use guessed URLs, generic homepages, `example.com`, or fabricated book-only records. Omit any claim lacking a URL-backed source in Stage 1.
6. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) independent of evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`).
7. **Preserve `#323` 5-way delivery classification:** In every `claim.detail`, record `delivery: <delivered-hud-notice|viewer-broadcast|personal-message-127|non-carl-recipient|timeline-event-only-unestablished>`.
   - If `delivery: delivered-hud-notice`, also note `kind: <floor|system|quest|progression|achievement|reward|skill> | severity: <info|success|warning|critical>` and either sourced verbatim text or add `verbatim_notice_text_unrecorded` to `unknowns`.
   - If `delivery: timeline-event-only-unestablished`, add `notification_delivery_unestablished` to `unknowns`.
8. **Intra-floor `dependencies` & no self-referencing contradictions:**
   - In `dependencies[]`, only reference claim IDs defined **within the same floor ledger**; record cross-floor references in `claim.detail` prose instead.
   - In `contradictions[]`, never reference a claim's own `id` (`claimId` must always point to a *different* claim ID in the same ledger). Record single-claim source nuances in `evidence[].note` instead.
9. **No CCI runtime authoring:** Do not invent CCI runtime event types, `causationId` strings, schema changes, or UI components.
10. **Strict schema compliance:** Use only fields and enum values defined in `app/domain/schema/research-claim.schema.json`:
    - Valid `domain` values: `floor-system`, `crawler`, `quest`, `broadcast`, `other`.
    - Valid `kind` values: `event`, `observation`, `state`.
    - Valid `evidence[].relationship` values: `supports`, `corroborates`, `contradicts`, `context` (never `qualifies`).
    - Place `unknowns`, `dependencies`, and `contradictions` at the claim-record level alongside `claim` and `evidence`.
11. **Audit before returning:** Verify that every `evidence[].sourceId` matches an entry in that floor's `sources` array, every `sources[].url` matches Stage 1 verbatim, and no Floor 8+ (Book 6+) events are included.

## YAML contract

The repository schema (`app/domain/schema/research-claim.schema.json`) is authoritative. Emit one YAML code block per floor (`floor: 4` through `floor: 7`), labeled with a brief floor heading (e.g., `### Floor 4`, `### Floor 5`, `### Floor 6`, `### Floor 7`) and no other prose:

```yaml
schemaVersion: crawler-research/v1
storyId: dcc
floor: 4
sources:
  - id: src-fandom-fourth-floor
    kind: wiki
    trust: corroborating
    title: Fourth Floor | Dungeon Crawler Carl Wiki
    url: https://dungeon-crawler-carl.fandom.com/wiki/Fourth_Floor
claims:
  - id: F4-FLR-001
    domain: floor-system
    kind: event
    claim:
      summary: Carl and Princess Donut arrive on the Fourth Floor (The Iron Tangle) at the opening of Book 3.
      detail: "concept: floor-boundary | book: 3 | chapter: 1 | floorName: The Iron Tangle | delivery: delivered-hud-notice | kind: floor | severity: info | Carl and Donut emerge into the Fourth Floor's labyrinthine subway-and-train network."
    evidence:
      - sourceId: src-fandom-fourth-floor
        locator:
          book: 3
          chapter: 1
          section: Overview
        relationship: supports
        confidence: confirmed
    unknowns:
      - verbatim_notice_text_unrecorded
  - id: F4-TIME-001
    domain: floor-system
    kind: observation
    claim:
      summary: The Fourth Floor opens with a stated collapse countdown duration.
      detail: "concept: collapse-countdown | book: 3 | chapter: 1 | remaining: 14 days | precision: exact | delivery: delivered-hud-notice | kind: floor | severity: info | Initial collapse timer announced upon Floor 4 opening."
    evidence:
      - sourceId: src-fandom-fourth-floor
        locator:
          book: 3
          chapter: 1
          section: Floor Rules
        relationship: supports
        confidence: corroborated
    unknowns:
      - verbatim_notice_text_unrecorded
```

Use stable per-floor claim IDs:
- `F{n}-FLR-001` (floor boundaries: entry, canonical title, stairwell unlock/descent)
- `F{n}-RULE-001` (floor-specific rules, mechanics, and exploits)
- `F{n}-TIME-001` (collapse countdowns and phase breaks)
- `F{n}-POP-001` (crawler population telemetry)
- `F{n}-SPINE-001` (major narrative / encounter chapter anchors)

Output only the per-floor headings and YAML code blocks.
