# Stage 2 Extraction — Crafting Workstations, Recipes & Crawler-Specific Extensions (Books 1–7 / Floors 1–9)

## Purpose

Convert the supplied Stage 1 Crafting Workstations, Recipes & Crawler-Specific Extensions report (and any explicitly supplied supplemental notes) into source-backed `crawler-research/v1` YAML claim ledgers for **Issues #128 and #131**.

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (`floor: 1` through `floor: 9` — omit any floor with zero supported claims). If Stage 1 was split into passes (e.g., Floors 1–4, 5–7, 8–9), run Stage 2 once per pass using the same per-floor YAML contract.

This is structured evidence extraction, not CCI runtime modeling or code authoring.

---

## Extraction Rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & strict concept tagging:** Keep each claim narrow and independently testable. Prefix every `claim.detail` with **exactly one** of these concept tags:
   - `concept: workstation-unlock` (acquiring, placing, or upgrading a crafting table, workbench tool, or workshop room such as *Sapper's Table*, *Alchemist's Table*, *Advanced Bomb Maker's Workshop*)
   - `concept: crafted-item` (a specific crafted explosive, trap, potion, scroll, or modified device with its workstation, inputs, recipe source, and output)
   - `concept: cookbook-unlock` (acquisition, visibility rules, or mechanics of *The Dungeon Anarchist's Cookbook*)
   - `concept: cookbook-entry` (a specific prior author's edition/note read or applied by Carl, or a new entry written by Carl)
   - `concept: extension-interface` (unlock or state change of a distinct crawler-specific interface: *Personal Space*, *NPC Hire Menu*, *Guild Space*, *System Marketplace*, *Floor 8 Card/Deck Interface*, *Floor 9 Faction Command*, or *Dungeon Book of the Floor Club* classification)
3. **Structured fields in `claim.detail`:**
   - Explicitly include **all** of the following fields on **every** claim:
     - `concept: <workstation-unlock|crafted-item|cookbook-unlock|cookbook-entry|extension-interface>`
     - `subject: <exact table, crafted item, cookbook entry/author, or interface name>`
     - `owner: <carl|donut|katia|mordecai|party|guild:...|all-crawlers|other:...>`
     - `triggeredBy: <box|achievement|class-selection|quest|floor-rule|cookbook|action|item|other>:<detail>` (or `triggeredBy: unstated`)
     - `book: <1..7>` and `chapter: <positive integer or unstated>` (in `evidence[].locator`, include `book` and a positive integer `chapter` **only when known** — omit `chapter` when unknown; use `section: Epilogue` when citing an Epilogue)
     - `delivery: <delivered-hud-notice|viewer-broadcast|personal-message-127|non-carl-recipient|timeline-event-only-unestablished>`
   - Additional fields by concept:
     - For `workstation-unlock`: `workstationState: <inventory-only|placed-operational|upgraded>` and `tableLevel: <integer or unstated>`
     - For `crafted-item`: `workstation: <table name or field-crafted> | inputs: <list or unstated> | recipeSource: <cookbook:...|skill|mordecai|improvised|unstated> | output: <item and qty>`
     - For `cookbook-entry`: `edition: <integer or unstated> | author: <author name or carl>`
   - If `delivery: delivered-hud-notice`, also include `kind: <achievement|progression|skill|quest|reward|system|floor> | severity: <info|success|warning|critical>` and either verbatim text or add `verbatim_notice_text_unrecorded` to `unknowns`.
   - If `delivery: timeline-event-only-unestablished`, add `notification_delivery_unestablished` to `unknowns`.
4. **Strict `sources[].id` pattern (CRITICAL):**
   - Every `sources[].id` and `evidence[].sourceId` **MUST** match `^src-[a-z0-9][a-z0-9-]*$` (lowercase letters, digits, and hyphens only, starting with `src-`).
   - **NEVER** use `S-001`, `SRC-01`, uppercase characters, or underscores in `sources[].id`.
   - Keep `sources[].id` definitions consistent across floors if the same source appears on multiple floors.
5. **YAML quoting safety (CRITICAL):**
   - Double-quote **every** `summary:` and `detail:` value (and any string containing `#`, `:`, `'`, or special characters). Escape internal double quotes as `\"`.
6. **Verbatim online URLs mandatory:** Copy every `sources[].url` verbatim from Stage 1. Omit any claim lacking a URL-backed source in Stage 1.
7. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) separate from evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`).
8. **Intra-floor `dependencies` & no self-referencing contradictions:**
   - `dependencies[]` may **only** reference claim IDs in the **same** floor ledger. Put cross-floor links (e.g., Floor 2 Sapper's Table acquisition → Floor 4 placement) in `claim.detail` prose.
   - `contradictions[]` must never reference the claim's own `id`.
9. **Strict schema compliance (`app/domain/schema/research-claim.schema.json`):**
   - Valid `domain` enum values: `pet`, `crawler`, `inventory`, `equipment`, `quest`, `party`, `broadcast`, `achievement`, `skills`, `magic`, `floor-system`, `other` (use `equipment` or `inventory` for workstations/crafted items, `other` or `skills` for Cookbook entries, `floor-system` or `other` for Personal Space/Marketplace/Deck/Faction interfaces).
   - Valid `kind` values: `event`, `observation`, `state`.
   - Valid `sources[].kind` values: `official-text`, `official-audio`, `official-preview`, `wiki`, `fan-compendium`, `discussion`, `editorial`.
   - Valid `evidence[].relationship` values: `supports`, `corroborates`, `contradicts`, `context`.
10. **Audit before returning:** Verify every `sources[].id` matches `^src-[a-z0-9][a-z0-9-]*$`, every `sourceId` exists in that floor's `sources`, every `summary:`/`detail:` is double-quoted, no non-integer `locator.chapter`, all `dependencies[]` are intra-floor, and no Floor 10+ content is included.

---

## YAML Contract

Emit one YAML code block per floor (`floor: 1` through `floor: 9`), labeled with a brief floor heading (`### Floor 1`, etc.) and no other prose.

> **Template Notice:** The YAML block below is strictly an illustrative schema template using placeholder values (`<...>`). Extract only facts directly supported by the supplied Stage 1 report.

```yaml
schemaVersion: crawler-research/v1
storyId: dcc
floor: 4
sources:
  - id: src-example-wiki
    kind: wiki
    trust: corroborating
    title: "<Exact Source Title from Stage 1>"
    url: https://example-wiki-url-from-stage-1.invalid/page
claims:
  - id: F4-WRK-001
    domain: equipment
    kind: event
    claim:
      summary: "Carl places crafting tables in the Royal Palace crafting studio in Book 3: Chapter 4."
      detail: "concept: workstation-unlock | subject: <Table Name> | owner: carl | workstationState: placed-operational | tableLevel: 1 | triggeredBy: action:placing crafting tables in Personal Space | book: 3 | chapter: 4 | delivery: delivered-hud-notice | kind: achievement | severity: success | Transitions crafting from inventory-only to operational workstation."
    evidence:
      - sourceId: src-example-wiki
        locator:
          book: 3
          chapter: 4
        relationship: supports
        confidence: confirmed
    unknowns:
      - verbatim_notice_text_unrecorded
  - id: F4-CBK-001
    domain: other
    kind: event
    claim:
      summary: "Carl acquires The Dungeon Anarchist's Cookbook (25th Edition) in Book 3: Chapter 7."
      detail: "concept: cookbook-unlock | subject: The Dungeon Anarchist's Cookbook (25th Edition) | owner: carl | triggeredBy: action:Prize Carousel selection | book: 3 | chapter: 7 | delivery: timeline-event-only-unestablished | Unlocks Carl's crawler-specific hidden cookbook interface."
    evidence:
      - sourceId: src-example-wiki
        locator:
          book: 3
          chapter: 7
        relationship: supports
        confidence: confirmed
    unknowns:
      - notification_delivery_unestablished
```

Use stable per-floor claim IDs:
- `F{n}-WRK-001` (`workstation-unlock`: tables, tools, workshops, upgrades)
- `F{n}-CRF-001` (`crafted-item`: crafted items and input/table/output recipe chains)
- `F{n}-CBK-001` (`cookbook-unlock` / `cookbook-entry`: Anarchist's Cookbook unlock, prior editions/authors, Carl's entries)
- `F{n}-EXT-001` (`extension-interface`: Personal Space, Guild Space, System Marketplace, Floor 8 Deck UI, Floor 9 Faction Command, Book of the Floor Club)

Output only the per-floor headings and YAML code blocks.
