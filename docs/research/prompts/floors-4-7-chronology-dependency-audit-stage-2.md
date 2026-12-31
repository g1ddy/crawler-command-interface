# Stage 2 Extraction — Chronology, Chapter-Anchor & Cross-Domain Dependency Audit (Books 3–5 / Floors 4–7)

## Purpose

Convert the supplied Stage 1 Chronology, Chapter-Anchor & Cross-Domain Dependency Audit report (and any explicitly supplied supplemental notes) into source-backed `crawler-research/v1` YAML claim ledgers for **Issue #361**.

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (`floor: 4` through `floor: 7` — omit any floor with zero supported claims). If Stage 1 was split into Floors 4–5 and Floors 6–7 passes to avoid truncation, run Stage 2 once per pass using the same per-floor YAML contract.

This is structured evidence extraction, not CCI runtime modeling or code authoring.

## Extraction Rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & strict audit concept tagging:** Keep each claim narrow and independently testable (never bundle two unrelated chapter anchors, or a causal dependency and an unrelated contradiction, into one claim). Prefix every `claim.detail` with **exactly one** of these five audit concept tags:
   - `concept: chapter-anchor` (resolving a missing or ambiguous book/chapter anchor — or tight narrative bounds — for a Floor 4–7 event)
   - `concept: causal-dependency` (verifying a strict prerequisite → dependent link, such as item acquired → item-granted skill/spell, achievement unlocked → box granted/opened, quest accepted → updated/resolved, or party join/leave → party action)
   - `concept: sequence-order` (establishing strict relative ordering between events within a floor, correcting chapter inversions, or sequencing Floor 7's ~10-minute Epilogue timeline)
   - `concept: floor-boundary-clarification` (clarifying cross-floor boundaries such as Floor 4 achievements earned vs. boxes opened on Floor 5 Ch. 2, Floor 5 Emberus quest issuance vs. Floor 6 Update 1, or Floor 6 Pole Position / party merge vs. Floor 7 exploit / departure)
   - `concept: contradiction-resolution` (documenting or resolving conflicting chapter citations, misplaced floor assignments, duplicate timeline records, or unverified wiki/TOC artifacts such as Floor 7 *Collective Bargaining*)
3. **Structured attribution, causation, chronology & `#323` delivery in `claim.detail`:**
   - Explicitly include **all** of the following fields on **every** claim (never omit `triggeredBy` or `delivery`):
     - `concept: <chapter-anchor|causal-dependency|sequence-order|floor-boundary-clarification|contradiction-resolution>`
     - `subject: <exact event, item, skill, quest, achievement, or timeline relationship>`
     - `owner: <carl|donut|katia|prepotente|party|all-crawlers|other:...>`
     - `triggeredBy: <kill|action|quest|achievement|item|deity|floor-rule|party|broadcast|other>:<detail>` (or `triggeredBy: unstated`)
     - `book: <3|4|5>` and `chapter: <positive integer or unstated>` (in `evidence[].locator`, include `book` and a positive integer `chapter` **only when known** — omit `chapter` from `evidence[].locator` when unknown, e.g., Book 5 Epilogue on Floor 7; use `section: Epilogue` in `evidence[].locator` when citing the Book 5 Epilogue)
     - `delivery: <delivered-hud-notice|viewer-broadcast|personal-message-127|non-carl-recipient|timeline-event-only-unestablished>`
   - If `delivery: delivered-hud-notice`, also include `kind: <achievement|progression|skill|quest|reward|system|floor> | severity: <info|success|warning|critical>` and either sourced verbatim notice text or add `verbatim_notice_text_unrecorded` to `unknowns`.
   - If `delivery: timeline-event-only-unestablished`, add `notification_delivery_unestablished` to `unknowns`.
   - When relevant, preserve `prerequisite: <event/item/state>` and `dependent: <event/skill/outcome>` (for `causal-dependency`), `before: <event>` and `after: <event>` (for `sequence-order`), or `earnedFloor: <n> | resolvedFloor: <m>` (for `floor-boundary-clarification`).
4. **Strict `sources[].id` pattern (CRITICAL):**
   - Every `sources[].id` (and every `evidence[].sourceId`) **MUST** match `^src-[a-z0-9][a-z0-9-]*$` (lowercase letters, digits, and hyphens only, starting with `src-`, e.g., `src-fandom-book5`, `src-spoilerfreecarl-book4`).
   - **NEVER** use `S-001`, `SRC-01`, uppercase characters, or underscores in `sources[].id` — those fail `research-claim.schema.json` validation.
5. **YAML quoting safety for `summary:` and `detail:` (CRITICAL):**
   - **Always wrap `summary:` (and `detail:`) in double quotes `"..."` whenever the text contains `#` (e.g., `Bubble #543`, `ranked #3`, `Issue #361`) or `:` (e.g., `Book 5: Chapter 48`, `concept: chapter-anchor`)** — or safely double-quote all `summary:` and `detail:` strings — so YAML parsers never interpret `#` as a comment or `:` as a nested mapping. Escape any internal double quotes as `\"`.
6. **Verbatim online URLs mandatory:** Preserve exact source titles, URLs, source kinds/trust, locators, and qualifications supplied by Stage 1. Every emitted `sources` entry must include an exact, accessible URL copied unchanged from Stage 1 — never use guessed URLs, generic homepages, `example.com`, or fabricated book-only records. Cite only sources that actually support the specific claim. Omit any claim lacking a URL-backed source in Stage 1.
7. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) independent of evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`).
8. **Intra-floor `dependencies` & no self-referencing contradictions:**
   - In `dependencies[]`, **only** reference claim IDs defined **within the same floor ledger** (e.g., a Floor 6 `causal-dependency` or `sequence-order` claim depending on an earlier Floor 6 `chapter-anchor` claim). Record cross-floor links (such as Floor 4 → Floor 5 or Floor 6 → Floor 7) in `claim.detail` prose instead of `dependencies[]`.
   - In `contradictions[]`, never reference a claim's own `id` (`claimId` must always point to a *different* claim ID in the same floor ledger). Record single-claim source nuances in `evidence[].note` instead.
9. **No CCI runtime authoring:** Do not invent CCI runtime event types, `causationId` strings, schema changes, or UI components.
10. **Strict schema compliance (`app/domain/schema/research-claim.schema.json`):**
    - Valid `domain` enum values (choose the primary domain of the audited event): `pet`, `crawler`, `inventory`, `equipment`, `quest`, `party`, `broadcast`, `achievement`, `skills`, `magic`, `floor-system`, `other`.
    - Valid `kind` values: `event`, `observation`, `state`.
    - Valid `sources[].kind` values: `official-text`, `official-audio`, `official-preview`, `wiki`, `fan-compendium`, `discussion`, `editorial`.
    - Valid `evidence[].relationship` values: `supports`, `corroborates`, `contradicts`, `context` (never `qualifies`).
    - Place `unknowns`, `dependencies`, and `contradictions` at the claim-record level alongside `claim` and `evidence`.
11. **Audit before returning:** Verify that:
    - every `sources[].id` and `evidence[].sourceId` matches `^src-[a-z0-9][a-z0-9-]*$` (no `S-001`),
    - every `evidence[].sourceId` exists in that floor's `sources` array,
    - every `sources[].url` matches Stage 1 verbatim,
    - every `summary:` containing `#` or `:` is double-quoted,
    - every `claim.detail` includes a valid audit `concept:`, `triggeredBy:`, and `#323` `delivery:` classification,
    - no `evidence[].locator.chapter` has a non-integer value,
    - every `dependencies[]` entry references a claim ID in the **same** floor ledger,
    - no Floor 8+ (Book 6+) events are included.

## YAML Contract

The repository schema (`app/domain/schema/research-claim.schema.json`) is authoritative. Emit one YAML code block per floor (`floor: 4` through `floor: 7`), labeled with a brief floor heading (e.g., `### Floor 4`, `### Floor 5`, `### Floor 6`, `### Floor 7`) and no other prose.

> **Template Notice:** The YAML block below is strictly an illustrative schema template using placeholder values (`<...>`). Never copy example claims into your output — extract only facts directly supported by the supplied Stage 1 report.

```yaml
schemaVersion: crawler-research/v1
storyId: dcc
floor: 6
sources:
  - id: src-example-source
    kind: wiki
    trust: corroborating
    title: "<Exact Source Title from Stage 1>"
    url: https://example-wiki-url-from-stage-1.invalid/page
claims:
  - id: F6-ANC-001
    domain: quest
    kind: event
    claim:
      summary: "<Quest Name> is issued in Book 5: Chapter <N>."
      detail: "concept: chapter-anchor | subject: <Quest Name> issuance | owner: all-crawlers | triggeredBy: floor-rule:<trigger from Stage 1> | book: 5 | chapter: <N> | delivery: delivered-hud-notice | kind: quest | severity: critical | Anchors quest issuance as an atomic event."
    evidence:
      - sourceId: src-example-source
        locator:
          book: 5
          chapter: 1
        relationship: supports
        confidence: confirmed
    unknowns:
      - verbatim_notice_text_unrecorded
  - id: F6-ANC-002
    domain: quest
    kind: event
    claim:
      summary: "<Quest Name> fails at its deadline in Book 5: Chapter <N>."
      detail: "concept: chapter-anchor | subject: <Quest Name> failure | owner: all-crawlers | triggeredBy: quest:<Quest Name> expiration | book: 5 | chapter: <N> | delivery: delivered-hud-notice | kind: quest | severity: critical | Anchors quest failure separately from issuance to preserve strict claim atomicity."
    evidence:
      - sourceId: src-example-source
        locator:
          book: 5
          chapter: 1
        relationship: supports
        confidence: confirmed
    dependencies:
      - F6-ANC-001
    unknowns:
      - verbatim_notice_text_unrecorded
  - id: F6-DEP-001
    domain: floor-system
    kind: event
    claim:
      summary: "Failure of <Quest Name> in Chapter <N> causally triggers <Floor Penalty>."
      detail: "concept: causal-dependency | subject: <Floor Penalty> | owner: all-crawlers | prerequisite: <Quest Name> failure | dependent: <Floor Penalty> activated | triggeredBy: quest:<Quest Name> expiration | book: 5 | chapter: <N> | delivery: delivered-hud-notice | kind: floor | severity: critical | Verifies strict causal ordering from failure to penalty."
    evidence:
      - sourceId: src-example-source
        locator:
          book: 5
          chapter: 1
        relationship: supports
        confidence: confirmed
    dependencies:
      - F6-ANC-002
    unknowns:
      - verbatim_notice_text_unrecorded
```

Use stable per-floor claim IDs:
- `F{n}-ANC-001` (`chapter-anchor`: resolved chapter anchors or tight narrative bounds for unanchored events)
- `F{n}-DEP-001` (`causal-dependency`: verified cross-domain prerequisite → dependent causal links)
- `F{n}-SEQ-001` (`sequence-order`: strict intra-floor sequence ordering and chapter-inversion fixes)
- `F{n}-BND-001` (`floor-boundary-clarification`: cross-floor handoff clarifications such as earned on Floor `n` vs. resolved/opened on Floor `n+1`)
- `F{n}-CON-001` (`contradiction-resolution`: conflicting chapter citations, misplaced floor records, or unverified wiki/TOC artifacts)

Output only the per-floor headings and YAML code blocks.
