# Stage 2 Extraction — Fan Box Sponsors, Sponsor Interest, and Patronage (Books 1–5 / Floors 1–7)

## Purpose

Convert the supplied Stage 1 Fan Box Sponsors, Sponsor Interest, and Patronage research report (and any explicitly supplied supplemental evidence notes) into source-backed `crawler-research/v1` YAML claim ledgers for **Issue #321** (*“Add Favorites and Patrons to the Ratings tab”*) and **Issue #125** (*“Add Sponsorship only with explicit relationship state”*).

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (`floor: 1` through `floor: 7` — omit any floor with zero supported claims).

This is structured evidence extraction, not CCI runtime modeling or semantic validation.

## Extraction rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental evidence notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & strict concept tagging:** Keep each claim narrow and independently testable. Prefix every `claim.detail` with an explicit concept tag so downstream ingestion never conflates distinct domains:
   - `concept: patronage-mechanics` (3-slot cap, auction timing, audience-patron definition or explicit absence)
   - `concept: patron-count` (explicit numeric reading or explicit statement that no separate audience-patron count exists)
   - `concept: sponsor-interest` (ambient interest, rumor, or pre-agreement bid — *not* an active sponsorship)
   - `concept: fan-box-sponsor` (one-off sponsored gift/Fan Box — *not* an ongoing sponsorship contract)
   - `concept: sponsorship-lifecycle` (formal offer, auction award, active sponsor relationship, slot count, stated benefit/obligation, secret/proxy revelation, or termination/change)
   - `concept: sponsorship-channel` (HUD Sponsorship tab unlock or one-way sponsor note mechanics)
3. **Verbatim online URLs mandatory:** Preserve exact source titles, URLs, source kinds/trust, locators, and qualifications supplied by Stage 1. Every emitted `sources` entry must include an exact, accessible URL copied unchanged from Stage 1 — never use guessed URLs, generic homepages, `example.com`, or fabricated book-only records. If a claim lacks an accessible URL-backed source in Stage 1, omit it from the YAML ledger.
4. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) independent of evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`).
5. **Preserve numeric & slot fidelity:**
   - Never default unreported `Patrons` counts to `0`.
   - Record slot usage explicitly (e.g., `1 of 3 patronage slots occupied`) without converting a slot cap into an audience-patron count.
   - Preserve exact recipient (`Carl`, `Princess Donut`, `Katia Grim`, `Quan Ch`, `Grull`, `Hekla`, etc.) and exact sponsor entity name (or `sponsor_unidentified` in `unknowns`).
6. **Preserve secret vs. public revelation chronology:** When a secret/proxy sponsorship begins earlier than Carl learns of it, extract the **relationship** and **Carl's discovery/revelation** as separate atomic claims with their respective anchors.
7. **Preserve delivery-channel evidence (`#323` 5-way rubric):** In `claim.detail`, record `delivery: <delivered-hud-notice|viewer-broadcast|personal-message-127|non-carl-recipient|timeline-event-only-unestablished>`.
   - If `delivery: delivered-hud-notice`, also note `kind: <achievement|progression|skill|quest|reward|system|floor> | severity: <info|success|warning|critical>` and either sourced verbatim text or add `verbatim_notice_text_unrecorded` to `unknowns`.
   - If `delivery: timeline-event-only-unestablished`, add `notification_delivery_unestablished` to `unknowns`.
   - Never classify one-way sponsor notes or `#127` private messages as `delivered-hud-notice`.
8. **No self-referencing contradictions:** In `contradictions[]`, never reference a claim's own `id` (`claimId` must always point to a *different* claim ID). Record single-claim nuances or discrepancy notes in `evidence[].note` instead.
9. **No CCI runtime authoring:** Do not invent CCI event types, `Sponsorship` schemas, UI tabs, capability flags, or modeling dispositions.
10. **Strict schema compliance:** Use only fields and enum values defined in `app/domain/schema/research-claim.schema.json`:
    - Valid `domain` values for this scope: `broadcast`, `inventory`, `crawler`, `party`, `pet`, `floor-system`, `other`.
    - Valid `kind` values: `event`, `observation`, `state`.
    - Valid `evidence[].relationship` values: `supports`, `corroborates`, `contradicts`, `context`.
    - Place `unknowns`, `dependencies`, and `contradictions` at the claim-record level alongside `claim` and `evidence`.
11. **Audit before returning:** Verify that every `evidence[].sourceId` matches an entry in that floor's `sources` array, and every `sources[].url` matches Stage 1 verbatim.

## Required coverage when supported by the supplied material

- Exact canon relationship between `Patrons` (slots vs. unattached audience count) and formal `Sponsorship` across Floors 1–7.
- Every sourced Fan Box / sponsor-funded box on Floors 1–7 (recipient, box tier/name, sponsor entity, trigger, contents, anchor).
- Sponsor Interest signals and pre-sponsorship state on Floors 1–3.
- Formal Floors 4–7 Sponsorship lifecycles (Carl/Valtay, Donut/Princess D'nadia, Katia/Princess Formidable, and disclosed rivals) including offers, slot usage, benefits, obligations, proxy/secret revelations, Floors 4–6 → Floor 7 rollover/transitions, and HUD Sponsorship tab/messaging mechanics.
- Delivery channel classification (`#323` rubric), explicit unknowns, and contradictions.

## YAML contract

The repository schema (`app/domain/schema/research-claim.schema.json`) is authoritative. Emit one YAML code block per floor (`floor: 1`, `floor: 2`, `floor: 3`, `floor: 4`, `floor: 5`, `floor: 6`, `floor: 7`), labeled with a brief floor heading (e.g., `### Floor 2`, `### Floor 4`, `### Floor 5`) and no other prose:

```yaml
schemaVersion: crawler-research/v1
storyId: dcc
floor: 4
sources:
  - id: src-fandom-sponsors
    kind: wiki
    trust: corroborating
    title: Sponsors | Dungeon Crawler Carl Wiki
    url: https://dungeon-crawler-carl.fandom.com/wiki/Sponsors
claims:
  - id: F4-SPON-001
    domain: broadcast
    kind: event
    claim:
      summary: Valtay Corporation secures a formal sponsorship agreement with Carl on Floor 4.
      detail: "concept: sponsorship-lifecycle | recipient: Carl | sponsor: Valtay Corporation | slotsUsed: 1 of 3 patronage slots | delivery: delivered-hud-notice | kind: system | severity: info | verbatimText: unrecorded | Formal sponsorship begins on Floor 4, distinct from Fan Box sponsorships and unattached audience counts."
    evidence:
      - sourceId: src-fandom-sponsors
        locator:
          book: 3
          chapter: 11
          section: Floor 4 Sponsorship
        relationship: supports
        confidence: corroborated
    unknowns:
      - verbatim_notice_text_unrecorded
      - separate_audience_patron_count_floor_4
```

Use stable per-floor claim IDs: `F{n}-SPON-001` (sponsorship lifecycle / interest / channel), `F{n}-FBOX-001` (Fan Box sponsors), and `F{n}-PAT-001` (patronage mechanics / patron count). Output only the per-floor headings and YAML code blocks.
