# Stage 2 Extraction — Party, Pets & Companions Lifecycle (Books 3–5 / Floors 4–7)

## Purpose

Convert the supplied Stage 1 Party, Pets & Companions Lifecycle research report (and any explicitly supplied supplemental notes) into source-backed `crawler-research/v1` YAML claim ledgers for **Issue #355**.

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (`floor: 4` through `floor: 7` — omit any floor with zero supported claims).

This is structured evidence extraction, not CCI runtime modeling or semantic validation.

## Extraction rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & strict concept tagging:** Keep each claim narrow and independently testable (never bundle two independent roster, pet, or companion transitions into one claim). Prefix every `claim.detail` with an explicit concept tag:
   - `concept: party-roster` (formal Party join, leave, leadership change, party merge/split, or party-level restriction)
   - `concept: ally-boundary` (explicit confirmation that a recurring ally, guildmate, or coalition member is NOT a formal Party member)
   - `concept: pet-progression` (Mongo or another pet's level-up, growth/evolution, title/bond update, deployment, or condition change)
   - `concept: pet-acquisition` (acquisition, hatching, hostility change, or bonding of a new dungeon pet-class mob or familiar)
   - `concept: companion-manager` (Mordecai's floor-by-floor Manager form/status, Samantha/Psamathe non-pet companion status, or other non-pet NPC companions)
   - `concept: guild-boundary` (Floor 6+ Official Guild formation/membership kept distinct from formal Party membership)
3. **Structured attribution & chronology in `claim.detail`:**
   - Explicitly include `subject: <crawler/pet/companion name>` and `classification: <formal-party-member|bonded-pet|unbonded-pet|manager|non-pet-companion|ally-not-party|guild-member>` on every claim.
   - When applicable, preserve `bondHolder: <carl|donut|katia|none|other:...>`, `owner: <carl|donut|katia|party|none|other:...>`, `witness: <carl|donut|katia|other:...>`, and `triggeredBy: <party-invite|party-merge|pet-bond|class-benefit|item|quest|system-rule|combat>:<detail>`.
   - Include `book: <3|4|5>` and `chapter: <number or unstated>` in `claim.detail`; in `evidence[].locator`, include `book` and a positive integer `chapter` **only when known** (omit `chapter` from `evidence[].locator` when unknown).
4. **Keep transitions atomic:** Never merge acquisition, hostility change, bonding, level-up, condition change, or party join/leave into a single claim — emit separate claims with their own chapter anchors.
5. **Verbatim online URLs mandatory:** Preserve exact source titles, URLs, source kinds/trust, locators, and qualifications supplied by Stage 1. Every emitted `sources` entry must include an exact, accessible URL copied unchanged from Stage 1 — never use guessed URLs, generic homepages, `example.com`, or fabricated book-only records. Omit any claim lacking a URL-backed source in Stage 1.
6. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) independent of evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`).
7. **Preserve `#323` 5-way delivery classification:** In every `claim.detail`, record `delivery: <delivered-hud-notice|viewer-broadcast|personal-message-127|non-carl-recipient|timeline-event-only-unestablished>`.
   - If `delivery: delivered-hud-notice`, also note `kind: <achievement|progression|skill|quest|reward|system|floor> | severity: <info|success|warning|critical>` and either sourced verbatim text or add `verbatim_notice_text_unrecorded` to `unknowns`.
   - If `delivery: timeline-event-only-unestablished`, add `notification_delivery_unestablished` to `unknowns`.
8. **Intra-floor `dependencies` & no self-referencing contradictions:**
   - In `dependencies[]`, only reference claim IDs defined **within the same floor ledger**; record cross-floor references in `claim.detail` prose instead.
   - In `contradictions[]`, never reference a claim's own `id` (`claimId` must always point to a *different* claim ID in the same ledger). Record single-claim source nuances in `evidence[].note` instead.
9. **No CCI runtime authoring:** Do not invent CCI runtime event types, `causationId` strings, schema changes, or UI components.
10. **Strict schema compliance:** Use only fields and enum values defined in `app/domain/schema/research-claim.schema.json`:
    - Valid `domain` values: `party`, `pet`, `crawler`, `floor-system`, `other`.
    - Valid `kind` values: `event`, `observation`, `state`.
    - Valid `evidence[].relationship` values: `supports`, `corroborates`, `contradicts`, `context` (never `qualifies`).
    - Place `unknowns`, `dependencies`, and `contradictions` at the claim-record level alongside `claim` and `evidence`.
11. **Audit before returning:** Verify that every `evidence[].sourceId` matches an entry in that floor's `sources` array, every `sources[].url` matches Stage 1 verbatim, no `evidence[].locator.chapter` has a non-integer value, and no Floor 8+ (Book 6+) events are included.

## YAML contract

The repository schema (`app/domain/schema/research-claim.schema.json`) is authoritative. Emit one YAML code block per floor (`floor: 4` through `floor: 7`), labeled with a brief floor heading (e.g., `### Floor 4`, `### Floor 5`, `### Floor 6`, `### Floor 7`) and no other prose:

```yaml
schemaVersion: crawler-research/v1
storyId: dcc
floor: 4
sources:
  - id: src-fandom-katia
    kind: wiki
    trust: corroborating
    title: Katia Grim | Dungeon Crawler Carl Wiki
    url: https://dungeon-crawler-carl.fandom.com/wiki/Katia_Grim
  - id: src-fandom-mordecai
    kind: wiki
    trust: corroborating
    title: Mordecai | Dungeon Crawler Carl Wiki
    url: https://dungeon-crawler-carl.fandom.com/wiki/Mordecai
claims:
  - id: F4-PTY-001
    domain: party
    kind: state
    claim:
      summary: Katia Grim travels and fights as a formal member of The Royal Court of Princess Donut on Floor 4.
      detail: "concept: party-roster | subject: Katia Grim | classification: formal-party-member | book: 3 | chapter: 1 | delivery: timeline-event-only-unestablished | Katia descends with Carl, Donut, and Mongo onto Floor 4 as an active member of The Royal Court of Princess Donut."
    evidence:
      - sourceId: src-fandom-katia
        locator:
          book: 3
          chapter: 1
          section: Fourth Floor
        relationship: supports
        confidence: confirmed
    unknowns:
      - notification_delivery_unestablished
  - id: F4-COMP-001
    domain: other
    kind: state
    claim:
      summary: Mordecai serves as Donut's Manager on Floor 4 outside the formal crawler party roster.
      detail: "concept: companion-manager | subject: Mordecai | classification: manager | owner: donut | triggeredBy: class-benefit:Manager Benefit | book: 3 | chapter: unstated | delivery: timeline-event-only-unestablished | Mordecai remains Donut's Manager on Floor 4 and is not a formal crawler party member or dungeon pet."
    evidence:
      - sourceId: src-fandom-mordecai
        locator:
          book: 3
          section: Fourth Floor
        relationship: supports
        confidence: corroborated
    unknowns:
      - notification_delivery_unestablished
```

Use stable per-floor claim IDs:
- `F{n}-PTY-001` (formal party roster joins, leaves, merges, and ally/guild boundaries)
- `F{n}-PET-001` (Mongo progression, new pet acquisitions/bonds, and other dungeon pets)
- `F{n}-COMP-001` (Mordecai Manager forms, Samantha/Psamathe, and non-pet companion distinctions)

Output only the per-floor headings and YAML code blocks.
