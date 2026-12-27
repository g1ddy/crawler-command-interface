# Stage 2 Extraction — Equipment Loadout, Pet Gear & Consumable/Ticket Lifecycle (Books 1–5 / Floors 1–7)

## Purpose

Convert the supplied Stage 1 Equipment Loadout, Pet Gear & Consumable/Ticket Lifecycle research report (and any explicitly supplied supplemental notes) into source-backed `crawler-research/v1` YAML claim ledgers for **Issue #350**.

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (`floor: 1` through `floor: 7` — omit any floor with zero supported claims).

This is structured evidence extraction, not CCI runtime modeling or semantic validation.

## Extraction rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & strict concept tagging:** Keep each claim narrow and independently testable. Prefix every `claim.detail` with an explicit concept tag:
   - `concept: equipment-lifecycle` (equip, unequip, upgrade, or destruction/loss of a crawler item)
   - `concept: slot-rules` (in-universe slot cap or equipment restriction, e.g., finger rings vs. toe rings, barefoot/primal rules)
   - `concept: pet-gear` (transfer to or equipping/unequipping of gear on Mongo or another pet)
   - `concept: consumable-ticket-lifecycle` (acquisition, stacking, consumption, or floor-descent expiration of admission tickets, skill potions, or key quest consumables)
3. **Strict attribution separation:** In every `claim.detail`, explicitly separate:
   - `owner: <carl|donut|katia|party|other:...>`
   - `inventoryHolder: <carl|donut|katia|party|none-equipped-on-pet|consumed|unknown>`
   - `equippedOn: <carl|donut|mongo|katia|none|unknown>`
   - `slot: <exact slot name or unstated>`
   - `triggeredBy: <achievement|quest|sponsor|fan-vote|system-rule|loot|shop|craft>:<exact name>` (when applicable)
4. **Keep lifecycle transitions atomic:** Never merge acquisition, equipping, upgrading, unequipping, or consumption into a single claim — emit separate claims with their own chapter anchors (e.g., Donut acquiring `Enchanted Fang Caps` vs. equipping them on Mongo; Carl acquiring Big Top Tickets in Ch. 4/6 vs. consuming them in Ch. 9).
5. **Verbatim online URLs mandatory:** Preserve exact source titles, URLs, source kinds/trust, locators, and qualifications supplied by Stage 1. Every emitted `sources` entry must include an exact, accessible URL copied unchanged from Stage 1 — never use guessed URLs, generic homepages, `example.com`, or fabricated book-only records. Omit any claim lacking a URL-backed source in Stage 1.
6. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) independent of evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`).
7. **Preserve `#323` 5-way delivery classification:** In `claim.detail`, record `delivery: <delivered-hud-notice|viewer-broadcast|personal-message-127|non-carl-recipient|timeline-event-only-unestablished>`.
   - If `delivery: delivered-hud-notice`, also note `kind: <achievement|progression|skill|quest|reward|system|floor> | severity: <info|success|warning|critical>` and either sourced verbatim text or add `verbatim_notice_text_unrecorded` to `unknowns`.
   - If `delivery: timeline-event-only-unestablished`, add `notification_delivery_unestablished` to `unknowns`.
8. **No self-referencing contradictions:** In `contradictions[]`, never reference a claim's own `id` (`claimId` must always point to a *different* claim ID). Record single-claim source nuances in `evidence[].note` instead.
9. **No CCI runtime authoring:** Do not invent CCI runtime event types, `causationId` strings, schema changes, or UI components. (When referencing a manifest item from Floors 1–3, mention its manifest `eventId` in `claim.detail` only as a cross-reference note.)
10. **Strict schema compliance:** Use only fields and enum values defined in `app/domain/schema/research-claim.schema.json`:
    - Valid `domain` values: `equipment`, `inventory`, `pet`, `quest`, `crawler`, `floor-system`, `other`.
    - Valid `kind` values: `event`, `observation`, `state`.
    - Valid `evidence[].relationship` values: `supports`, `corroborates`, `contradicts`, `context` (never `qualifies`).
    - Place `unknowns`, `dependencies`, and `contradictions` at the claim-record level alongside `claim` and `evidence`.
11. **Audit before returning:** Verify that every `evidence[].sourceId` matches an entry in that floor's `sources` array, and every `sources[].url` matches Stage 1 verbatim.

## YAML contract

The repository schema (`app/domain/schema/research-claim.schema.json`) is authoritative. Emit one YAML code block per floor (`floor: 1` through `floor: 7`), labeled with a brief floor heading (e.g., `### Floor 1`, `### Floor 3`) and no other prose:

```yaml
schemaVersion: crawler-research/v1
storyId: dcc
floor: 3
sources:
  - id: src-fandom-mongo
    kind: wiki
    trust: corroborating
    title: Mongo | Dungeon Crawler Carl Wiki
    url: https://dungeon-crawler-carl.fandom.com/wiki/Mongo
claims:
  - id: F3-PETG-001
    domain: pet
    kind: event
    claim:
      summary: Donut transfers the Enchanted Fang Caps to Mongo and equips them on him in Book 2 Ch. 13.
      detail: "concept: pet-gear | owner: donut | inventoryHolder: none-equipped-on-pet | equippedOn: mongo | slot: fangs-mouth | triggeredBy: quest:Upgraded Quest Box | manifestRef: evt-f3-fang-caps-equipped | delivery: non-carl-recipient | Donut equips the Enchanted Fang Caps onto Mongo so they leave Donut's inventory and attach to Mongo's gear."
    evidence:
      - sourceId: src-fandom-mongo
        locator:
          book: 2
          chapter: 13
          section: Equipment
        relationship: supports
        confidence: corroborated
    unknowns:
      - exact_fang_caps_stat_bonus_unstated
```

Use stable per-floor claim IDs: `F{n}-EQP-001` (crawler equipment lifecycle / slot rules), `F{n}-PETG-001` (pet-equipped gear), and `F{n}-CONS-001` (admission tickets & consumables). Output only the per-floor headings and YAML code blocks.
