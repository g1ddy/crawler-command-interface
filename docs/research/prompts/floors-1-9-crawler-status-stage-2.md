# Stage 2 Extraction — Crawler Status & Progression Catch-Up (Books 1–7 / Floors 1–9)

## Purpose

Convert the supplied Stage 1 Crawler Status & Progression report (and any explicitly supplied supplemental notes) into source-backed `crawler-research/v1` YAML claim ledgers.

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (`floor: 1` through `floor: 9` — omit any floor with zero supported claims). If Stage 1 was split into passes (e.g., Floors 1–4, 5–7, 8–9), run Stage 2 once per pass using the same per-floor YAML contract.

This is structured evidence extraction, not CCI runtime modeling or code authoring.

---

## Extraction Rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & strict concept tagging:** Keep each claim narrow and independently testable (do not bundle a level-up, an item equip, and a leaderboard rank into one claim). Prefix every `claim.detail` with **exactly one** of these concept tags:
   - `concept: level-milestone` (crawler or pet level entry, level-up, or exit level)
   - `concept: stat-snapshot` (base or modified attributes STR/INT/CON/DEX/CHA, HP/MP vitals, or permanent stat-bonus changes)
   - `concept: identity-progression` (race, class, subclass, specialization, or Mordecai/Samantha form changes)
   - `concept: gear-loadout` (item acquired, equipped, upgraded, unequipped, or destroyed in a specific slot on a crawler or pet)
   - `concept: title-deity-sponsor` (title granted/active, deity worship, patron/sponsor contract)
   - `concept: affiliation-rank` (party/guild/faction membership transitions and Top-10 leaderboard rank snapshots)
3. **Structured fields in `claim.detail`:**
   - Explicitly include **all** of the following fields on **every** claim:
     - `concept: <level-milestone|stat-snapshot|identity-progression|gear-loadout|title-deity-sponsor|affiliation-rank>`
     - `subject: <exact crawler/pet/item/title/rank>`
     - `owner: <carl|donut|katia|mongo|mordecai|samantha|prepotente|party|guild:...|other:...>`
     - `triggeredBy: <level-up|class-selection|achievement|box|quest|kill|patron-auction|floor-rule|party|action|other>:<detail>` (or `triggeredBy: unstated`)
     - `book: <1..7>` and `chapter: <positive integer or unstated>` (in `evidence[].locator`, include `book` and a positive integer `chapter` **only when known** — omit `chapter` when unknown; use `section: Epilogue` when citing an Epilogue)
     - `delivery: <delivered-hud-notice|viewer-broadcast|personal-message-127|non-carl-recipient|timeline-event-only-unestablished>`
   - Additional fields by concept:
     - For `level-milestone`: `level: <integer>` (and `previousLevel: <integer>` if stated)
     - For `stat-snapshot`: `statType: <base|modified|delta>` and explicit `STR/INT/CON/DEX/CHA/HP/MP` values only when sourced
     - For `gear-loadout`: `action: <acquired|equipped|upgraded|unequipped|destroyed> | slot: <slot or unstated> | equippedOn: <crawler/pet>`
     - For `affiliation-rank`: `rank: <integer>` (for leaderboard claims) or `status: <joined|left|active>` (for party/guild/faction claims)
   - If `delivery: delivered-hud-notice`, include `kind: <achievement|progression|skill|quest|reward|system|floor> | severity: <info|success|warning|critical>` and verbatim text or add `verbatim_notice_text_unrecorded` to `unknowns`.
   - If `delivery: timeline-event-only-unestablished`, add `notification_delivery_unestablished` to `unknowns`.
4. **Strict `sources[].id` pattern (CRITICAL):**
   - Every `sources[].id` and `evidence[].sourceId` **MUST** match `^src-[a-z0-9][a-z0-9-]*$` (lowercase letters, digits, and hyphens only, starting with `src-`).
   - **NEVER** use `S-001`, `SRC-01`, uppercase characters, or underscores in `sources[].id`.
   - Keep `sources[].id` definitions consistent across floors when the same source is cited on multiple floors.
5. **YAML quoting safety (CRITICAL):**
   - Double-quote **every** `summary:` and `detail:` value (and any string containing `#`, `:`, `'`, or special characters). Escape internal double quotes as `\"`.
6. **Verbatim online URLs mandatory:** Copy every `sources[].url` verbatim from Stage 1. Omit any claim lacking a URL-backed source in Stage 1.
7. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) separate from evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`).
8. **Intra-floor `dependencies` & no self-referencing contradictions:**
   - `dependencies[]` may **only** reference claim IDs in the **same** floor ledger. Put cross-floor links in `claim.detail` prose.
   - `contradictions[]` must never reference the claim's own `id`.
9. **Strict schema compliance (`app/domain/schema/research-claim.schema.json`):**
   - Valid `domain` enum values: `pet`, `crawler`, `inventory`, `equipment`, `quest`, `party`, `broadcast`, `achievement`, `skills`, `magic`, `floor-system`, `other` (use `crawler` for levels/stats/race/class/titles, `pet` for Mongo levels/pet gear, `equipment` for crawler gear loadout, `party` for party/guild/faction membership, `broadcast` for leaderboard ranks/sponsors).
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
floor: 8
sources:
  - id: src-example-wiki
    kind: wiki
    trust: corroborating
    title: "<Exact Source Title from Stage 1>"
    url: https://example-wiki-url-from-stage-1.invalid/page
claims:
  - id: F8-LVL-001
    domain: crawler
    kind: observation
    claim:
      summary: "Princess Donut reaches Level <N> on Floor 8 in Book 6: Chapter <C>."
      detail: "concept: level-milestone | subject: Princess Donut Level <N> | owner: donut | level: <N> | triggeredBy: level-up:combat xp | book: 6 | chapter: <C> | delivery: non-carl-recipient | Establishes Donut's sourced Floor 8 level milestone."
    evidence:
      - sourceId: src-example-wiki
        locator:
          book: 6
          chapter: 1
        relationship: supports
        confidence: corroborated
  - id: F8-GER-001
    domain: equipment
    kind: event
    claim:
      summary: "Carl equips <Item Name> in his <Slot> slot in Book 6: Chapter <C>."
      detail: "concept: gear-loadout | subject: <Item Name> | owner: carl | action: equipped | slot: <Slot> | equippedOn: carl | triggeredBy: action:equipping gear | book: 6 | chapter: <C> | delivery: timeline-event-only-unestablished | Tracks active Floor 8 loadout change."
    evidence:
      - sourceId: src-example-wiki
        locator:
          book: 6
          chapter: 1
        relationship: supports
        confidence: confirmed
    unknowns:
      - notification_delivery_unestablished
```

Use stable per-floor claim IDs:
- `F{n}-LVL-001` (`level-milestone`: crawler and pet level milestones)
- `F{n}-STA-001` (`stat-snapshot`: attributes and vitals)
- `F{n}-IDN-001` (`identity-progression`: race, class, subclass, manager/companion form)
- `F{n}-GER-001` (`gear-loadout`: equipped/unequipped/upgraded/destroyed gear by slot)
- `F{n}-TIT-001` (`title-deity-sponsor`: titles, deity worship, patrons/sponsors)
- `F{n}-AFF-001` (`affiliation-rank`: party/guild/faction status and leaderboard rank)

Output only the per-floor headings and YAML code blocks.
