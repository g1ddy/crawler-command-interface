# Stage 2 Extraction — Skills, Magic & Crafting/Cookbook Progression (Books 3–5 / Floors 4–7)

## Purpose

Convert the supplied Stage 1 Skills, Magic & Crafting/Cookbook Progression research report (and any explicitly supplied supplemental notes) into source-backed `crawler-research/v1` YAML claim ledgers for **Issue #356**.

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (`floor: 4` through `floor: 7` — omit any floor with zero supported claims).

This is structured evidence extraction, not CCI runtime modeling or semantic validation.

## Extraction rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & strict concept tagging:** Keep each claim narrow and independently testable (never bundle two distinct skills, spells, recipes, or separate level-ups into one claim). Prefix every `claim.detail` with an explicit concept tag:
   - `concept: skill-grant` (initial acquisition of a skill)
   - `concept: skill-progression` (level-up, tier milestone, or cap increase for an existing skill)
   - `concept: skill-rules` (in-universe skill cap, Primal uncapping, or training mechanic)
   - `concept: spell-grant` (initial acquisition of a permanent, item-granted, or scroll spell)
   - `concept: spell-progression` (spell level/tier upgrade or newly revealed Spell Inspector telemetry)
   - `concept: cookbook-crafting` (Dungeon Anarchist's Cookbook acquisition, secrecy rule, recipe study, or crafting table/technique milestone)
3. **Structured attribution, mechanics & chronology in `claim.detail`:**
   - Explicitly include `subject: <exact skill, spell, or recipe name>` and `owner: <carl|donut|katia|other:...>`.
   - When applicable, preserve `witness: <carl|donut|katia|other:...>`, `triggeredBy: <class-selection|item|potion|tome|cookbook|quest|achievement|deity|practice|training|upgrade>:<detail>`, and for spells `grantType: <permanent|item-granted|scroll>`.
   - Include stated numeric/inspector metadata when sourced (e.g., `level: <integer or range>`, `manaCost: <value>`, `cooldown: <value>`, `duration: <value>`); record unstated metadata in `unknowns` rather than inventing values.
   - Include `book: <3|4|5>` and `chapter: <number or unstated>` in `claim.detail`; in `evidence[].locator`, include `book` and a positive integer `chapter` **only when known** (omit `chapter` from `evidence[].locator` when unknown).
4. **Keep transitions atomic:** Never merge skill/spell acquisition with later level-ups, or Cookbook acquisition with individual recipe uses — emit separate claims with their own chapter anchors and matching sources.
5. **Verbatim online URLs mandatory:** Preserve exact source titles, URLs, source kinds/trust, locators, and qualifications supplied by Stage 1. Every emitted `sources` entry must include an exact, accessible URL copied unchanged from Stage 1 — never use guessed URLs, generic homepages, `example.com`, or fabricated book-only records. Cite only sources that actually support the specific claim. Omit any claim lacking a URL-backed source in Stage 1.
6. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) independent of evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`).
7. **Preserve `#323` 5-way delivery classification:** In every `claim.detail`, record `delivery: <delivered-hud-notice|viewer-broadcast|personal-message-127|non-carl-recipient|timeline-event-only-unestablished>`.
   - If `delivery: delivered-hud-notice`, also note `kind: <skill|progression|system|achievement|quest|reward|floor> | severity: <info|success|warning|critical>` and either sourced verbatim text or add `verbatim_notice_text_unrecorded` to `unknowns`.
   - If `delivery: timeline-event-only-unestablished`, add `notification_delivery_unestablished` to `unknowns`.
8. **Intra-floor `dependencies` & no self-referencing contradictions:**
   - In `dependencies[]`, only reference claim IDs defined **within the same floor ledger**; record cross-floor references in `claim.detail` prose instead.
   - In `contradictions[]`, never reference a claim's own `id` (`claimId` must always point to a *different* claim ID in the same ledger). Record single-claim source nuances in `evidence[].note` instead.
9. **No CCI runtime authoring:** Do not invent CCI runtime event types, `causationId` strings, schema changes, or UI components.
10. **Strict schema compliance:** Use only fields and enum values defined in `app/domain/schema/research-claim.schema.json`:
    - Valid `domain` values: `skills`, `magic`, `crawler`, `equipment`, `other`.
    - Valid `kind` values: `event`, `observation`, `state`.
    - Valid `evidence[].relationship` values: `supports`, `corroborates`, `contradicts`, `context` (never `qualifies`).
    - Place `unknowns`, `dependencies`, and `contradictions` at the claim-record level alongside `claim` and `evidence`.
11. **Audit before returning:** Verify that every `evidence[].sourceId` matches an entry in that floor's `sources` array, every `sources[].url` matches Stage 1 verbatim, no `evidence[].locator.chapter` has a non-integer value, every claim tests one atomic fact, and no Floor 8+ (Book 6+) events are included.

## YAML contract

The repository schema (`app/domain/schema/research-claim.schema.json`) is authoritative. Emit one YAML code block per floor (`floor: 4` through `floor: 7`), labeled with a brief floor heading (e.g., `### Floor 4`, `### Floor 5`, `### Floor 6`, `### Floor 7`) and no other prose:

```yaml
schemaVersion: crawler-research/v1
storyId: dcc
floor: 4
sources:
  - id: src-fandom-cookbook
    kind: wiki
    trust: corroborating
    title: Dungeon Anarchist's Cookbook | Dungeon Crawler Carl Wiki
    url: https://dungeon-crawler-carl.fandom.com/wiki/Dungeon_Anarchist%27s_Cookbook
  - id: src-fandom-donut
    kind: wiki
    trust: corroborating
    title: Princess Donut | Dungeon Crawler Carl Wiki
    url: https://dungeon-crawler-carl.fandom.com/wiki/Princess_Donut
claims:
  - id: F4-CRFT-001
    domain: skills
    kind: event
    claim:
      summary: Carl receives the 25th Edition Dungeon Anarchist's Cookbook on Floor 4 as a secret crafting and survival compendium.
      detail: "concept: cookbook-crafting | subject: Dungeon Anarchist's Cookbook | owner: carl | triggeredBy: quest:Prize Carousel | book: 3 | chapter: unstated | delivery: delivered-hud-notice | kind: reward | severity: success | Carl selects the 25th Edition Dungeon Anarchist's Cookbook on Floor 4, unlocking access to prior anarchists' crafting notes under strict secrecy rules."
    evidence:
      - sourceId: src-fandom-cookbook
        locator:
          book: 3
          section: Overview
        relationship: supports
        confidence: confirmed
    unknowns:
      - verbatim_notice_text_unrecorded
  - id: F4-SPL-001
    domain: magic
    kind: observation
    claim:
      summary: Princess Donut casts her existing Clockwork Triplicate spell during combat on Floor 4.
      detail: "concept: spell-progression | subject: Clockwork Triplicate | owner: donut | witness: carl | grantType: permanent | book: 3 | chapter: unstated | delivery: timeline-event-only-unestablished | Donut casts Clockwork Triplicate (previously granted on Floor 3) during Floor 4 combat to summon temporary duplicates."
    evidence:
      - sourceId: src-fandom-donut
        locator:
          book: 3
          section: Spells
        relationship: supports
        confidence: corroborated
    unknowns:
      - notification_delivery_unestablished
      - spell_level_unstated
      - mana_cost_unstated
      - cooldown_unstated
      - duration_unstated
```

Use stable per-floor claim IDs:
- `F{n}-SKL-001` (skill grants, level-ups, specializations, and cap rules)
- `F{n}-SPL-001` (spell grants, upgrades, and Spell Inspector metadata)
- `F{n}-CRFT-001` (Dungeon Anarchist's Cookbook & crafting recipe/table milestones)

Output only the per-floor headings and YAML code blocks.
