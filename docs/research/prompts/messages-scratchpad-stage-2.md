# Stage 2 Extraction — Messages, Chats, Scratchpad, and Notification Boundaries (Books 1–3)

## Purpose

Convert the supplied Stage 1 Messages & Scratchpad research report (and any explicitly supplied supplemental evidence notes) into source-backed `crawler-research/v1` YAML claim ledgers for Issue #127 and downstream Issue #323.

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (Floors 1, 2, 3, and/or 4 — omit any floor with zero supported claims).

This is evidence extraction, not CCI runtime modeling or semantic validation.

## Extraction rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental evidence notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & canon terminology:** Keep each claim narrow and independently testable (e.g., separate a chat capability unlock from an individual message exchange, or a Scratchpad mention from a System/admin notice). Preserve canon terminology.
3. **Verbatim online URLs mandatory:** Preserve exact source titles, URLs, source kinds/trust, locators, and qualifications supplied by Stage 1. Every emitted `sources` entry must include an exact, accessible URL copied unchanged from Stage 1 — never use guessed URLs, generic homepages, `example.com`, or fabricated book-only records. If a claim lacks an accessible URL-backed source in the Stage 1 input, omit it from the YAML ledger.
4. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) independent of evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`). Do not assume physical book access; materially independent secondary sites may support `confirmed` confidence when no material conflict remains.
5. **Preserve sender, recipient, and channel explicitly:** For every message/chat claim, record the sender, recipient(s)/audience, and channel (e.g., party chat, private chat, System/admin HUD notice) in `claim.detail`, and list any unestablished fields (e.g., `exact_message_text`, `exact_timestamp`) in `unknowns`.
6. **Preserve the Messages vs. Notifications boundary (Issue #127 vs. #323):**
   - Clearly label in `claim.detail` whether the evidence supports a **personal message/chat**, a **HUD Scratchpad/note**, or a **System/HUD notification delivered to Carl**.
   - Never relabel spoken dialogue, generic timeline history, or viewer broadcasts as Messages.
   - Never assume HUD notification delivery solely from event type; if delivery to Carl is unestablished, record `notification_delivery_unestablished` in `unknowns`.
7. **Keep the Cookbook distinct from Scratchpad:** Do not merge *Dungeon Anarchist's Cookbook* item mechanics into HUD Scratchpad claims unless the Stage 1 evidence explicitly links them.
8. **No CCI runtime authoring:** Do not invent CCI event types, message schemas, UI tabs, capability flags, or modeling dispositions.
9. **Strict schema compliance:** Use only fields and enum values defined in `app/domain/schema/research-claim.schema.json`:
   - Valid `domain` values for this scope: `other`, `crawler`, `party`, `floor-system`, `inventory` (for Cookbook-adjacent context only). *(Note: `messages` is not a schema enum in `crawler-research/v1`; use `other` or `party`/`crawler` as appropriate.)*
   - Valid `kind` values: `event`, `observation`, `state`.
   - Place `unknowns`, `dependencies`, and `contradictions` at the claim-record level alongside `claim` and `evidence`.
10. **Audit before returning:** Verify that every `evidence[].sourceId` matches an entry in that floor's `sources` array, and every `sources[].url` matches Stage 1 verbatim.

## Required coverage when supported by the supplied material

- Chat / messaging unlocks, channels, and canon constraints.
- Consequential sourced message/chat exchanges (sender, recipient, channel, content summary, chronology).
- Scratchpad / HUD note semantics (explicitly distinguished from physical notes and the *Dungeon Anarchist's Cookbook*).
- Explicit System/admin HUD notices delivered to Carl vs. personal messages (for Issue #323).
- Unknowns, evidence gaps (including floors with no message/Scratchpad evidence), and contradictions.

## YAML contract

The repository schema (`app/domain/schema/research-claim.schema.json`) is authoritative. Emit one YAML code block per floor (`floor: 1`, `floor: 2`, `floor: 3`, `floor: 4`), labeled with a brief floor heading (e.g., `### Floor 3`, `### Floor 4`) and no other prose:

```yaml
schemaVersion: crawler-research/v1
storyId: dcc
floor: 3
sources:
  - id: src-dcc-wiki-third-floor
    kind: wiki
    trust: corroborating
    title: Third Floor — Dungeon Crawler Carl Wiki
    url: https://dungeon-crawler-carl.fandom.com/wiki/Third_Floor
claims:
  - id: F3-MSG-001
    domain: party
    kind: event
    claim:
      summary: Carl and Donut communicate via party chat during Floor 3 operations.
      detail: "Channel: party chat; sender/recipient: Carl and Princess Donut. Classification: personal party message (Issue #127), distinct from System/HUD notifications."
    evidence:
      - sourceId: src-dcc-wiki-third-floor
        locator:
          book: 2
          section: Floor Timeline
        relationship: supports
        confidence: corroborated
    unknowns:
      - exact_chapter_and_verbatim_message_text
```

Use stable per-floor claim IDs: `F1-MSG-001`, `F2-MSG-001`, `F3-MSG-001`, `F4-MSG-001` (or `F{n}-NOTE-001` for Scratchpad/note claims and `F{n}-NOTIF-001` for System/admin notice boundary claims). Output only the per-floor headings and YAML code blocks.
