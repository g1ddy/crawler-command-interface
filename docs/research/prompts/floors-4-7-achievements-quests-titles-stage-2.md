# Stage 2 Extraction — Achievements, Quests, Titles & Award Causation (Books 3–5 / Floors 4–7)

## Purpose

Convert the supplied Stage 1 Achievements, Quests, Titles & Award Causation research report (and any explicitly supplied supplemental notes) into source-backed `crawler-research/v1` YAML claim ledgers for **Issue #357**.

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (`floor: 4` through `floor: 7` — omit any floor with zero supported claims). If Stage 1 was split into Floors 4–5 and Floors 6–7 passes to avoid truncation, run Stage 2 once per pass using the same per-floor YAML contract.

This is structured evidence extraction, not CCI runtime modeling or semantic validation.

## Extraction rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & strict concept tagging:** Keep each claim narrow and independently testable (never bundle two distinct achievements, or a quest's acceptance and completion, or an achievement and an unrelated title into one claim). Prefix every `claim.detail` with an explicit concept tag:
   - `concept: achievement-unlock` (an achievement unlocked by Carl, Donut, Katia, or the party, including its reward-box causation)
   - `concept: quest-accepted` (initial issuance/acceptance of a personal, party, deity, guild, or mandatory world quest)
   - `concept: quest-updated` (material objective update, stage completion, or timer/condition change on an active quest)
   - `concept: quest-resolved` (completion, failure, expiration, or voiding of a quest, including rewards or penalties)
   - `concept: title-grant` (grant or upgrade of a named Title and its stated mechanical effects)
   - `concept: award-causation` (standalone causation link tying a specific trigger to a Reward Box when not already covered by an `achievement-unlock` or `quest-resolved` claim)
3. **Structured attribution, causation & chronology in `claim.detail`:**
   - Explicitly include `subject: <exact achievement, quest, or title name>`, `owner: <carl|donut|katia|party|all-crawlers|other:...>`, `triggeredBy: <kill|action|quest|achievement|deity|floor-rule|sponsor|other>:<detail>` (or `triggeredBy: unstated`), and `grantsReward: <exact box name & tier | title | penalty | none | unstated>` on **every** claim (never omit `triggeredBy` or `grantsReward`; use `none` or `unstated` when appropriate).
   - When applicable, preserve `witness: <carl|donut|katia|other:...>`.
   - For quests, include `questScope: <personal|party|world|deity|guild>` and `status: <accepted|updated|completed|failed|expired|voided>`.
   - Include `book: <3|4|5>` and `chapter: <number or unstated>` in `claim.detail`; in `evidence[].locator`, include `book` and a positive integer `chapter` **only when known** (omit `chapter` from `evidence[].locator` when unknown).
4. **Keep transitions atomic:** Never merge quest acceptance with quest updates or completion/failure — emit separate claims with their own chapter anchors and intra-floor `dependencies[]` links.
5. **Verbatim online URLs mandatory:** Preserve exact source titles, URLs, source kinds/trust, locators, and qualifications supplied by Stage 1. Every emitted `sources` entry must include an exact, accessible URL copied unchanged from Stage 1 — never use guessed URLs, generic homepages, `example.com`, or fabricated book-only records. Cite only sources that actually support the specific claim. Omit any claim lacking a URL-backed source in Stage 1.
6. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) independent of evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`).
7. **Preserve `#323` 5-way delivery classification:** In every `claim.detail`, record `delivery: <delivered-hud-notice|viewer-broadcast|personal-message-127|non-carl-recipient|timeline-event-only-unestablished>`.
   - If `delivery: delivered-hud-notice`, also note `kind: <achievement|quest|reward|progression|system|floor> | severity: <info|success|warning|critical>` and either sourced verbatim text or add `verbatim_notice_text_unrecorded` to `unknowns`.
   - If `delivery: timeline-event-only-unestablished`, add `notification_delivery_unestablished` to `unknowns`.
8. **Intra-floor `dependencies` & no self-referencing contradictions:**
   - In `dependencies[]`, only reference claim IDs defined **within the same floor ledger** (e.g., a `quest-resolved` claim depending on its `quest-accepted` claim on the same floor); record cross-floor references in `claim.detail` prose instead.
   - In `contradictions[]`, never reference a claim's own `id` (`claimId` must always point to a *different* claim ID in the same ledger). Record single-claim source nuances in `evidence[].note` instead.
9. **No CCI runtime authoring:** Do not invent CCI runtime event types, `causationId` strings, schema changes, or UI components.
10. **Strict schema compliance:** Use only fields and enum values defined in `app/domain/schema/research-claim.schema.json`:
    - Valid `domain` values: `achievement`, `quest`, `crawler`, `inventory`, `other`.
    - Valid `kind` values: `event`, `observation`, `state`.
    - Valid `evidence[].relationship` values: `supports`, `corroborates`, `contradicts`, `context` (never `qualifies`).
    - Place `unknowns`, `dependencies`, and `contradictions` at the claim-record level alongside `claim` and `evidence`.
11. **Audit before returning:** Verify that every `evidence[].sourceId` matches an entry in that floor's `sources` array, every `sources[].url` matches Stage 1 verbatim, no `evidence[].locator.chapter` has a non-integer value, every claim tests one atomic fact, and no Floor 8+ (Book 6+) events are included.

## YAML contract

The repository schema (`app/domain/schema/research-claim.schema.json`) is authoritative. Emit one YAML code block per floor (`floor: 4` through `floor: 7`), labeled with a brief floor heading (e.g., `### Floor 4`, `### Floor 5`, `### Floor 6`, `### Floor 7`) and no other prose:

```yaml
schemaVersion: crawler-research/v1
storyId: dcc
floor: 6
sources:
  - id: src-fandom-book5
    kind: wiki
    trust: corroborating
    title: Book 5 Chapter Summaries | Dungeon Crawler Carl Wiki
    url: https://dungeon-crawler-carl.fandom.com/wiki/Book_5_Chapter_Summaries
claims:
  - id: F6-QST-001
    domain: quest
    kind: event
    claim:
      summary: The Creeping Apocalypse mandatory world quest is issued to all Floor 6 crawlers at sunrise in Book 5, Chapter 48.
      detail: "concept: quest-accepted | subject: The Creeping Apocalypse | owner: all-crawlers | questScope: world | status: accepted | triggeredBy: floor-rule:Miriam Dom death at sunrise | grantsReward: unstated | book: 5 | chapter: 48 | delivery: delivered-hud-notice | kind: quest | severity: critical | Mandatory dawn-to-sunset world quest issued across Floor 6 requiring crawlers to stop the spreading threat or suffer permanent Blood Bar penalties."
    evidence:
      - sourceId: src-fandom-book5
        locator:
          book: 5
          chapter: 48
        relationship: supports
        confidence: confirmed
    unknowns:
      - verbatim_notice_text_unrecorded
  - id: F6-QST-002
    domain: quest
    kind: event
    claim:
      summary: Crawlers fail The Creeping Apocalypse on Floor 6, permanently activating 10-hour Blood Bars.
      detail: "concept: quest-resolved | subject: The Creeping Apocalypse | owner: all-crawlers | questScope: world | status: failed | triggeredBy: quest:The Creeping Apocalypse expiration | grantsReward: penalty:10-hour Blood Bars activated | book: 5 | chapter: 48 | delivery: delivered-hud-notice | kind: quest | severity: critical | Failure of The Creeping Apocalypse permanently activates 10-hour Blood Bars across Floor 6."
    evidence:
      - sourceId: src-fandom-book5
        locator:
          book: 5
          chapter: 48
        relationship: supports
        confidence: confirmed
    dependencies:
      - F6-QST-001
    unknowns:
      - verbatim_notice_text_unrecorded
```

Use stable per-floor claim IDs:
- `F{n}-ACH-001` (achievements and their reward-box causation links)
- `F{n}-QST-001` (quest acceptance, stage updates, and completion/failure outcomes)
- `F{n}-TTL-001` (title grants, upgrades, and stated mechanical effects)
- `F{n}-AWD-001` (standalone reward-box causation links not already represented under an achievement or quest claim)

Output only the per-floor headings and YAML code blocks.
