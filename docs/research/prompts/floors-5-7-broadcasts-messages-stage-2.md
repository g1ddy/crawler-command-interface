# Stage 2 Extraction — Broadcasts, Recaps, Top-10 Leaderboards, Messages & Scratchpad (Books 4–5 / Floors 5–7)

## Purpose

Convert the supplied Stage 1 Broadcasts, Recaps, Top-10 Leaderboards, Messages & Scratchpad research report (and any explicitly supplied supplemental notes) into source-backed `crawler-research/v1` YAML claim ledgers for **Issue #358** (continuing **#364** for Top-10 Leaderboards and supporting **#127** and **#323**).

Because `app/domain/schema/research-claim.schema.json` requires a single `floor: <integer>` per ledger file, emit **one YAML code block per floor** that has supported claims (`floor: 5`, `floor: 6`, `floor: 7` — omit any floor with zero supported claims, and do not emit Floor 4 or Floor 8+). If Stage 1 was split into Floor 5 and Floors 6–7 passes to avoid truncation, run Stage 2 once per pass using the same per-floor YAML contract.

This is structured evidence extraction, not CCI runtime modeling or semantic validation.

## Extraction rules

1. **No browsing / no outside knowledge:** Use only the supplied Stage 1 report and any explicitly supplied supplemental notes. Do not browse the web or fill gaps from outside knowledge.
2. **Atomic claims & strict concept tagging:** Keep each claim narrow and independently testable (never bundle a broadcast appearance with an audience metric reading, a show invitation with acceptance/appearance, a chat channel unlock with individual message exchanges, or two distinct leaderboard publications into one claim). Prefix every `claim.detail` with an explicit concept tag:
   - `concept: broadcast-recap` (recap episodes, crawl shows, off-dungeon interviews/invitations/appearances, Masquerade broadcasts, or Floor 7 collapse broadcast)
   - `concept: audience-telemetry` (point-in-time `viewers`, `followers`, `favorites`, `patrons`, `fameRank`, `bounty`, or broadcast-reported `remainingCrawlers` / population counts)
   - `concept: leaderboard-snapshot` (full Top-10 Crawler Leaderboard publications, `draft` vs `official` status, `#1`–`#10` rosters, levels, multiplied bounties, ties, and deaths/departures)
   - `concept: chat-channel-unlock` (unlock, configuration, or canon constraint of a messaging/chat channel such as Floor 6 Guild chat / *Safehome Yolanda*)
   - `concept: message-exchange` (consequential private, party, guild, external/legal, or admin message exchange with explicit sender, recipient, and channel)
   - `concept: scratchpad-note` (Carl's HUD Scratchpad entries or clearly distinguished *Dungeon Anarchist's Cookbook* personal notes)
3. **Structured attribution, causation & chronology in `claim.detail`:**
   - Explicitly include `subject: <exact broadcast, metric, leaderboard, channel, message topic, or note>`, `owner: <carl|donut|katia|party|guild:safehome-yolanda|all-crawlers|audience|other:...>` (or `recipient: <...>` for message exchanges), and `triggeredBy: <event|action|broadcast|floor-rule|boss-kill|deity|admin|message|other>:<detail>` (or `triggeredBy: unstated`) on **every** claim — never omit `triggeredBy`.
   - When applicable, preserve `witness: <carl|donut|katia|other:...>`.
   - For `leaderboard-snapshot` claims, record `status: <draft|official>` and every sourced `#1`–`#10` slot (name, level, multiplied bounty, ties, deaths/departures) in `claim.detail`, listing any unreported slots or fields in `unknowns`.
   - For `message-exchange` claims, record `sender: <...>`, `recipient: <...>`, and `channel: <private-chat|party-chat|guild-chat|external-legal|admin-system|written-note>` in `claim.detail`, listing unrecorded wording in `unknowns`.
   - For `scratchpad-note` claims, explicitly distinguish `noteSurface: <hud-scratchpad|cookbook|physical-note>` — never conflate the *Dungeon Anarchist's Cookbook* with a generic HUD Scratchpad unless Stage 1 explicitly equates them.
   - For `audience-telemetry` claims, use `kind: observation`, preserve exact numbers or explicit bounds (`>1,000,000`), never default unreported metrics to `0`, and keep Patrons distinct from Sponsorship.
   - Include `book: <4|5>` and `chapter: <number or unstated>` in `claim.detail`; in `evidence[].locator`, include `book` and a positive integer `chapter` **only when known** (omit `chapter` from `evidence[].locator` when unknown).
4. **Preserve `#323` 5-way delivery classification:** In every `claim.detail`, record `delivery: <viewer-broadcast|personal-message-127|delivered-hud-notice|non-carl-recipient|timeline-event-only-unestablished>`.
   - If `delivery: delivered-hud-notice`, also note `kind: <achievement|quest|reward|progression|system|floor> | severity: <info|success|warning|critical>` and either sourced verbatim text or add `verbatim_notice_text_unrecorded` to `unknowns`.
   - If `delivery: timeline-event-only-unestablished`, add `notification_delivery_unestablished` to `unknowns`.
5. **Schema-valid `sources[].id` format (CRITICAL):** Every `sources[].id` and `evidence[].sourceId` MUST match `^src-[a-z0-9][a-z0-9-]*$` (lowercase alphanumeric and hyphens only, prefixed with `src-`, e.g., `src-fandom-book5`, `src-spoilerfreecarl-book4`). **Never use `S-001`, `SRC-1`, uppercase letters, or underscores in `sourceId`!**
6. **YAML quoting safety for `summary:` and `detail:` (CRITICAL):** Always double-quote `claim.summary` whenever it contains `#` (e.g., `#1`, `#3`, `#10`) or `:` (or any special YAML indicator), so YAML parsers do not treat `#3` as an inline comment or `: ` as a nested mapping. Prefer double-quoting all `claim.summary` and `claim.detail` strings consistently.
7. **Verbatim online URLs mandatory:** Preserve exact source titles, URLs, source kinds/trust, locators, and qualifications supplied by Stage 1. Every emitted `sources` entry must include an exact, accessible URL copied unchanged from Stage 1 — never use guessed URLs, generic homepages, `example.com`, or fabricated book-only records. Cite only sources that actually support the specific claim. Omit any claim lacking a URL-backed source in Stage 1.
8. **Source trust vs. claim confidence:** Keep source `trust` (`primary`, `corroborating`, `candidate`) independent of evidence `confidence` (`confirmed`, `corroborated`, `candidate`, `disputed`).
9. **Intra-floor `dependencies` & no self-referencing contradictions:**
   - In `dependencies[]`, only reference claim IDs defined **within the same floor ledger** (e.g., an interview appearance depending on its invitation, or a message exchange depending on the Floor 6 Guild chat unlock on the same floor); record cross-floor references in `claim.detail` prose instead.
   - In `contradictions[]`, never reference a claim's own `id` (`claimId` must always point to a *different* claim ID in the same ledger). Record single-claim source nuances in `evidence[].note` instead.
10. **No CCI runtime authoring:** Do not invent CCI runtime event types, `causationId` strings, message/broadcast UI schemas, or implementation dispositions.
11. **Strict schema compliance:** Use only fields and enum values defined in `app/domain/schema/research-claim.schema.json`:
    - Valid `domain` values for this scope: `broadcast`, `crawler`, `party`, `floor-system`, `other`. *(Note: `messages`, `leaderboard`, and `scratchpad` are NOT schema enums — use `broadcast` for broadcasts/telemetry/leaderboards, `party` or `other` for chat/messages, `crawler` or `other` for Scratchpad/Cookbook notes, and `floor-system` for floor-wide population/collapse rules.)*
    - Valid `kind` values: `event`, `observation`, `state`.
    - Valid `evidence[].relationship` values: `supports`, `corroborates`, `contradicts`, `context` (never `qualifies`).
    - Place `unknowns`, `dependencies`, and `contradictions` at the claim-record level alongside `claim` and `evidence`.
12. **Audit before returning:** Verify that:
    - Every `sources[].id` and `evidence[].sourceId` matches `^src-[a-z0-9][a-z0-9-]*$` (zero `S-001` IDs) and exists in that floor's `sources` array,
    - Every `claim.summary` containing `#` or `:` is properly double-quoted,
    - Every `sources[].url` matches Stage 1 verbatim,
    - Every claim includes a valid `concept:` tag, `triggeredBy:`, and `#323` `delivery:` classification,
    - No `evidence[].locator.chapter` has a non-integer value,
    - Every `dependencies[]` reference points to a claim in the same floor ledger, and
    - No Floor 4 or Floor 8+ (Book 6+) events are included.

## YAML contract

The repository schema (`app/domain/schema/research-claim.schema.json`) is authoritative. Emit one YAML code block per floor (`floor: 5`, `floor: 6`, `floor: 7`), labeled with a brief floor heading (e.g., `### Floor 5`, `### Floor 6`, `### Floor 7`) and no other prose.

> **Template Notice:** The YAML block below is strictly an illustrative schema template using placeholder values (`<...>`). None of the example claims are factual and none may be copied into your output — extract only claims directly supported by the supplied Stage 1 report.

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
  - id: F6-LB-001
    domain: broadcast
    kind: observation
    claim:
      summary: "<Draft or Official> Floor 6 Top-10 Leaderboard lists <Crawler A> at #<Rank> and <Crawler B> at #<Rank>."
      detail: "concept: leaderboard-snapshot | subject: Floor 6 Top-10 Crawler Leaderboard | owner: all-crawlers | status: <draft|official> | triggeredBy: floor-rule:<publication trigger from Stage 1> | book: 5 | chapter: <N or unstated> | delivery: viewer-broadcast | Record every sourced #1-#10 crawler name, level, multiplied bounty, ties, and deaths/departures verbatim from Stage 1."
    evidence:
      - sourceId: src-example-source
        locator:
          book: 5
          chapter: 1
        relationship: supports
        confidence: corroborated
    unknowns:
      - unrecorded_slots_and_exact_multiplied_bounties
  - id: F6-MSG-001
    domain: party
    kind: event
    claim:
      summary: "<Channel Name> unlocks on Floor 6."
      detail: "concept: chat-channel-unlock | subject: <Channel Name> | owner: <owner scope> | triggeredBy: action:<unlock trigger from Stage 1> | book: 5 | chapter: <N or unstated> | delivery: delivered-hud-notice | kind: system | severity: info | <Channel unlock mechanics from Stage 1>."
    evidence:
      - sourceId: src-example-source
        locator:
          book: 5
          chapter: 1
        relationship: supports
        confidence: confirmed
    unknowns:
      - verbatim_notice_text_unrecorded
  - id: F6-MSG-002
    domain: party
    kind: event
    claim:
      summary: "<Sender> messages <Recipient> via <Channel Name>."
      detail: "concept: message-exchange | subject: <Message topic from Stage 1> | sender: <sender> | recipient: <recipient> | channel: <channel-id> | owner: <owner> | triggeredBy: event:<trigger from Stage 1> | book: 5 | chapter: <N or unstated> | delivery: personal-message-127 | Private messaging exchange distinct from System/HUD notifications."
    evidence:
      - sourceId: src-example-source
        locator:
          book: 5
          chapter: 1
        relationship: supports
        confidence: corroborated
    dependencies:
      - F6-MSG-001
    unknowns:
      - verbatim_message_text_unrecorded
```

Use stable per-floor claim IDs:
- `F{n}-BC-001` (broadcasts, recaps, off-dungeon interviews, and audience/population telemetry)
- `F{n}-LB-001` (Top-10 Crawler Leaderboard snapshots, rank shifts, and bounty publications)
- `F{n}-MSG-001` (chat channel unlocks and private/party/guild/external message exchanges)
- `F{n}-NOTE-001` (Carl's HUD Scratchpad entries and clearly distinguished Cookbook personal notes)

Output only the per-floor headings and YAML code blocks.
