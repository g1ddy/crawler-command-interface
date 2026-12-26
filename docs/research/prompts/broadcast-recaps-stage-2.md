# Stage 2 Extraction — Broadcasts, Recaps, Audience Metrics, and Leaderboards (Books 1–3)

## Purpose

Convert the supplied Stage 1 Broadcast & Recaps research report (and any explicitly supplied supplemental evidence notes) into source-backed `crawler-research/v1` YAML claim ledgers for Issue #322 and Issue #321.

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (Floors 1, 2, 3, and/or 4 — omit any floor with zero supported claims).

This is evidence extraction, not CCI runtime modeling or semantic validation.

## Extraction rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental evidence notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & canon terminology:** Keep each claim narrow and independently testable (e.g., separate a recap episode's broadcast event from an audience metric reading or a floor population reading reported during that episode). Preserve canon terminology.
3. **Verbatim online URLs mandatory:** Preserve exact source titles, URLs, source kinds/trust, locators, and qualifications supplied by Stage 1. Every emitted `sources` entry must include an exact, accessible URL copied unchanged from Stage 1 — never use guessed URLs, generic homepages, `example.com`, or fabricated book-only records. If a claim lacks an accessible URL-backed source in the Stage 1 input, omit it from the YAML ledger.
4. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) independent of evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`). Do not assume physical book access; materially independent secondary sites may support `confirmed` confidence when no material conflict remains.
5. **Preserve chartable numeric fidelity:**
   - Put explicit numeric readings (`viewers`, `followers`, `favorites`, `patrons`, `leaderboardRank`, `bounty`, `remainingCrawlers`, `collapseDeaths`) in `kind: observation` claims with exact numbers or explicit bounds (`>100,000`, `<10,000,000`, etc.) preserved in `claim.summary` / `claim.detail`.
   - Never convert approximate/bounded prose into an exact integer, and never default missing metrics to `0`.
   - Preserve the subject (`Carl` vs. `Donut` vs. floor-wide) and population scope explicitly in `claim.detail`.
6. **Preserve chronology vs. recap-reporting separation:** If a recap reports an earlier event, keep the claim on the floor where the fact/reading applies and note the reporting episode/chapter in `claim.detail` without shifting the underlying event's chronology.
7. **Preserve delivery-channel evidence (for Issue #323):** In `claim.detail`, note whether the Stage 1 evidence established a **System/HUD notice delivered to Carl**, a **viewer-facing broadcast** (seen or unseen by Carl), a **personal message/invite**, or **narration only**. If delivery to Carl was not established, record `notification_delivery_unestablished` in `unknowns` rather than assuming a popup occurred.
8. **Keep Patrons distinct from Sponsorship:** Never label patronage counts or audience interest as a sponsorship agreement.
9. **Distinguish invitation, acceptance, and appearance:** Extract invitations, acceptances, and on-air appearances as separate atomic claims when supported.
10. **No CCI runtime authoring:** Do not invent CCI event IDs, `BroadcastUpdated` / `observationMapping` payloads, UI tabs, or modeling dispositions.
11. **Strict schema compliance:** Use only fields and enum values defined in `app/domain/schema/research-claim.schema.json`:
    - Valid `domain` values for this scope: `broadcast`, `floor-system`, `crawler`, `party`, `other`.
    - Valid `kind` values: `event`, `observation`, `state`.
    - Place `unknowns`, `dependencies`, and `contradictions` at the claim-record level alongside `claim` and `evidence`.
12. **Audit before returning:** Verify that every `evidence[].sourceId` matches an entry in that floor's `sources` array, and every `sources[].url` matches Stage 1 verbatim.

## Required coverage when supported by the supplied material

- Recap episodes and broadcast show milestones (with floor/chapter chronology).
- Chartable audience & Ratings observations (`viewers`, `followers`, `favorites`, `patrons`, `fameRank`).
- Chartable floor-wide population and boss/collapse observations (`remainingCrawlers`, `collapseDeaths`, boss counts).
- Leaderboard and bounty snapshots (noting tentative/leaked vs. official publication).
- Show invitations, acceptances, and appearances (Carl, Donut, Katia) and consequential terms.
- Delivery-channel evidence (HUD notice vs. viewer broadcast vs. message vs. narration) and explicit unknowns/contradictions.

## YAML contract

The repository schema (`app/domain/schema/research-claim.schema.json`) is authoritative. Emit one YAML code block per floor (`floor: 1`, `floor: 2`, `floor: 3`, `floor: 4`), labeled with a brief floor heading (e.g., `### Floor 1`, `### Floor 2`, `### Floor 3`, `### Floor 4`) and no other prose:

```yaml
schemaVersion: crawler-research/v1
storyId: dcc
floor: 1
sources:
  - id: src-spoilerfreecarl-book1-recap
    kind: fan-compendium
    trust: corroborating
    title: Book 1 Recap — Spoiler-Free Carl
    url: https://spoilerfreecarl.com/book-1/recap/
claims:
  - id: F1-BC-001
    domain: broadcast
    kind: event
    claim:
      summary: Carl and Donut are interviewed on Dungeon Crawler After Hours with Odette at the end of the First Floor.
      detail: "Consequential broadcast appearance following First Floor completion. Delivery channel: in-person broadcast interview rather than a HUD popup."
    evidence:
      - sourceId: src-spoilerfreecarl-book1-recap
        locator:
          book: 1
          section: First Floor Recap
        relationship: supports
        confidence: corroborated
    unknowns:
      - exact_viewer_count_during_interview
```

Use stable per-floor claim IDs: `F1-BC-001`, `F2-BC-001`, `F3-BC-001`, `F4-BC-001` (or `F{n}-POP-001` / `F{n}-LB-001` if separating population and leaderboard claims). Output only the per-floor headings and YAML code blocks.
