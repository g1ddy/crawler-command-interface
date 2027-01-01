# Stage 2 Extraction — The Dungeon Anarchist's Cookbook Archive, Reveal Order, Authors & Marginalia (Books 3–7 / Floors 4–9)

## Purpose

Convert the supplied Stage 1 *Dungeon Anarchist's Cookbook* report (and any explicitly supplied supplemental notes) into source-backed `crawler-research/v1` YAML claim ledgers for **Issue #381** (child of **#131**).

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (`floor: 4` through `floor: 9` — omit any floor with zero supported claims, such as Floor 7 if no Cookbook reading occurs during the ~10-minute Great Race). If Stage 1 was split into passes (e.g., Floors 4–6 and Floors 8–9), run Stage 2 once per pass using the same per-floor YAML contract.

This is structured evidence extraction, not CCI runtime modeling or code authoring.

---

## Extraction Rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & strict concept tagging:** Keep each claim narrow and independently testable. Prefix every `claim.detail` with **exactly one** of these concept tags:
   - `concept: cookbook-unlock` (initial acquisition, *Escape Plan* reveal, stealth/visibility rules, soulbound carry-over, or HUD Scratchpad tab mechanics such as the Floor 5 Coffee Shop Author Kit tab shift and Floor 6 draft-page splitting)
   - `concept: cookbook-entry` (a prior author's entry read or cited by Carl, anchored to the floor/book/chapter Carl reveals it)
   - `concept: cookbook-reply` (a later author's marginalia, reply, correction, warning, or annotation responding to an earlier Cookbook entry)
   - `concept: cookbook-carl-entry` (an entry, dedication, warning, or working draft written by Carl for the 25th Edition)
   - `concept: cookbook-author-dossier` (a biographical fact, species, fate, or survival/reunion reveal about a prior Cookbook author, strictly anchored to the floor/book/chapter Carl learns it)
3. **Structured fields in `claim.detail`:**
   - Explicitly include **all** of the following fields on **every** claim:
     - `concept: <cookbook-unlock|cookbook-entry|cookbook-reply|cookbook-carl-entry|cookbook-author-dossier>`
     - `subject: <exact entry title/topic, author name, or mechanic name>`
     - `owner: carl` (or `other:<author>` only if strictly non-Carl context)
     - `triggeredBy: <action|item|skill|quest|floor-rule|cookbook|other>:<detail>` (or `triggeredBy: unstated`)
     - `book: <3..7>` and `chapter: <positive integer or unstated>` (in `evidence[].locator`, include `book` and a positive integer `chapter` **only when known** — omit `chapter` when unknown; use `section: Epilogue` when citing an Epilogue)
     - `delivery: <delivered-hud-notice|viewer-broadcast|personal-message-127|non-carl-recipient|timeline-event-only-unestablished>`
   - Additional required fields by concept:
     - For `cookbook-unlock`: `scratchpadState: <none|hidden-tab-2|shifted-tab-3|split-drafts|unchanged>`
     - For `cookbook-entry`: `edition: <integer or unstated> | author: <author name> | category: <recipe|exploit|lore|tactical-warning|personal-note|farewell> | revealOrder: <per-floor integer 1..N> | linkedOutcome: <crafted item/event or unstated>`
     - For `cookbook-reply`: `edition: <integer or unstated> | author: <reply author> | inReplyToAuthor: <parent author> | inReplyToEdition: <integer or unstated> | replyRelation: <replies-to|corrects|warns-about|expands-on|dedicates-to> | revealOrder: <per-floor integer 1..N>`
     - For `cookbook-carl-entry`: `edition: 25 | author: Carl | surface: <cookbook-25th-edition|hud-scratchpad-draft> | inReplyToAuthor: <prior author or none>`
     - For `cookbook-author-dossier`: `edition: <integer or unstated> | author: <author name> | knownStatusAtReveal: <unknown|deceased|alive-former-crawler|reunited|unstated>`
   - If a verbatim excerpt is not recorded in Stage 1 for an entry/reply, add `verbatim_excerpt_unrecorded` to `unknowns`.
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
   - `dependencies[]` may **only** reference claim IDs in the **same** floor ledger (e.g., a Floor 4 `cookbook-reply` may depend on its Floor 4 parent `cookbook-entry`). Put cross-floor links (e.g., a Floor 5 reply referencing a Floor 4 parent entry) in `claim.detail` prose.
   - `contradictions[]` must never reference the claim's own `id`.
9. **Strict schema compliance (`app/domain/schema/research-claim.schema.json`):**
   - Valid `domain` enum values: use `other` (or `skills` for *Escape Plan* unlock mechanics).
   - Valid `kind` values: `event`, `observation`, `state`.
   - Valid `sources[].kind` values: `official-text`, `official-audio`, `official-preview`, `wiki`, `fan-compendium`, `discussion`, `editorial`.
   - Valid `evidence[].relationship` values: `supports`, `corroborates`, `contradicts`, `context`.
10. **Audit before returning:** Verify every `sources[].id` matches `^src-[a-z0-9][a-z0-9-]*$`, every `sourceId` exists in that floor's `sources`, every `summary:`/`detail:` is double-quoted, no non-integer `locator.chapter`, all `dependencies[]` are intra-floor, `revealOrder` is strictly monotonic within each floor, and no Floor 10+ content is included.

---

## YAML Contract

Emit one YAML code block per floor (`floor: 4` through `floor: 9`), labeled with a brief floor heading (`### Floor 4`, etc.) and no other prose.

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
  - id: F4-CBK-UNL-001
    domain: other
    kind: event
    claim:
      summary: "Carl selects The Dungeon Anarchist's Cookbook from the Floor 4 Prize Carousel and reveals its hidden 25th Edition interface via Escape Plan in Book 3: Chapters 7–8."
      detail: "concept: cookbook-unlock | subject: The Dungeon Anarchist's Cookbook (25th Edition) | owner: carl | scratchpadState: hidden-tab-2 | triggeredBy: action:Prize Carousel selection and Escape Plan skill | book: 3 | chapter: 7 | delivery: timeline-event-only-unestablished | Appears blank to observers and appends a hidden Cookbook draft tab to Carl's Messaging Menu Scratchpad."
    evidence:
      - sourceId: src-example-wiki
        locator:
          book: 3
          chapter: 7
        relationship: supports
        confidence: confirmed
    unknowns:
      - notification_delivery_unestablished
  - id: F4-CBK-ENT-001
    domain: other
    kind: event
    claim:
      summary: "Carl reads <Author>'s <Edition>th Edition entry on <Topic> in Book 3: Chapter <N>."
      detail: "concept: cookbook-entry | subject: <Entry Topic> | owner: carl | edition: 9 | author: <Author> | category: recipe | revealOrder: 1 | linkedOutcome: <Crafted Item or Tactic> | triggeredBy: cookbook:reading prior edition entry | book: 3 | chapter: 10 | delivery: timeline-event-only-unestablished | <Concise summary of entry content>."
    evidence:
      - sourceId: src-example-wiki
        locator:
          book: 3
          chapter: 10
        relationship: supports
        confidence: corroborated
    dependencies:
      - F4-CBK-UNL-001
    unknowns:
      - verbatim_excerpt_unrecorded
      - notification_delivery_unestablished
  - id: F4-CBK-RPL-001
    domain: other
    kind: observation
    claim:
      summary: "Carl reads <Reply Author>'s <Edition>th Edition marginalia warning on <Parent Author>'s entry in Book 3: Chapter <N>."
      detail: "concept: cookbook-reply | subject: <Reply Topic> | owner: carl | edition: 19 | author: <Reply Author> | inReplyToAuthor: <Parent Author> | inReplyToEdition: 9 | replyRelation: warns-about | revealOrder: 2 | triggeredBy: cookbook:reading margin annotation | book: 3 | chapter: 10 | delivery: timeline-event-only-unestablished | <Concise summary of reply/annotation>."
    evidence:
      - sourceId: src-example-wiki
        locator:
          book: 3
          chapter: 10
        relationship: supports
        confidence: corroborated
    dependencies:
      - F4-CBK-ENT-001
    unknowns:
      - verbatim_excerpt_unrecorded
      - notification_delivery_unestablished
```

Use stable per-floor claim IDs:
- `F{n}-CBK-UNL-001` (`cookbook-unlock`: unlock, stealth rules, scratchpad tab mechanics)
- `F{n}-CBK-ENT-001` (`cookbook-entry`: prior-author entries read by Carl in chronological reveal order)
- `F{n}-CBK-RPL-001` (`cookbook-reply`: cross-author replies, corrections, warnings, and marginalia)
- `F{n}-CBK-CRL-001` (`cookbook-carl-entry`: Carl's 25th Edition authored entries and drafts)
- `F{n}-CBK-DOS-001` (`cookbook-author-dossier`: replay-gated author biographical/status reveals)

Output only the per-floor headings and YAML code blocks.
