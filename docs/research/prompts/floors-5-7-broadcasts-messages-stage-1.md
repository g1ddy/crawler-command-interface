# Stage 1 Research — Broadcasts, Recaps, Top-10 Leaderboards, Messages & Scratchpad (Books 4–5 / Floors 5–7)

## Purpose

Produce an evidence-rich Markdown research report covering **Broadcasts, Recaps, Audience Telemetry, Full Top-10 Crawler Leaderboards, Messages, Chat Channels, and Scratchpad / Notes** across **Books 4–5 (Floors 5–7)** for **Issue #358** (*Floors 5–7 Data: Broadcasts, Recaps, Messages & Scratchpad Completion*, continuing **#364** for Top-10 Leaderboards and supporting **#127** Messages/Scratchpad and **#323** notification delivery boundaries).

Scope:
- **Book 4** (*The Gate of the Feral Gods*): **Floor 5** (*The Bubbles*)
- **Book 5** (*The Butcher's Masquerade*): **Floor 6** (*The Hunting Grounds*) & **Floor 7** (*The Great Race*)

*(Floor 4 is already covered by `broadcast-recaps-research.yaml` and `messages-scratchpad-research.yaml` — do not duplicate Floor 4 findings.)*

**Strict Upper Cap:** Stop strictly at the end of **Floor 7 / Book 5 Epilogue** (Prepotente breaking Floor 7, the Floor 7 collapse broadcast/fallout, and crawlers descending to Floor 8). **Do not include Floor 8+ (Book 6+) broadcasts, leaderboards, messages, Scratchpad entries, or spoilers.**

This is canon research, not CCI modeling. Do not produce YAML/JSON, runtime event names, UI layouts, or implementation recommendations.

## Research scope

Investigate across Books 4–5 (Floors 5–7):

### 1. Broadcasts, Recaps & Audience Telemetry (Floors 5–7)
- **Recap episodes, crawl shows, and off-dungeon interviews:** Named recap episodes, syndicate/Borant/Valtay broadcasts, and off-dungeon interviews/appearances (e.g., Floor 5 Veriluxx / Odette interviews, Floor 6 *Butcher's Masquerade* gala/broadcasts and pre-show/post-show coverage, Floor 7 collapse broadcast and Epilogue syndicate fallout) with exact book/floor/chapter placement.
- **Distinguish invitation, acceptance, and appearance:** Keep show invitations, acceptances/negotiations (and consequential terms), and actual on-air appearances as separate atomic facts.
- **Chartable audience & Ratings telemetry (Carl, Donut, and party where stated):**
  - `viewers`, `followers`, `favorites`, `patrons`, `fameRank` / popularity rank, and `bounty` / skull counts or milestones — recorded as point-in-time numeric readings (exact or bounded, e.g., `>100,000`, never defaulting unreported metrics to `0`).
  - Keep **Patrons** strictly distinct from **Sponsorship** agreements.
- **Floor-wide population & broadcast progress counts:**
  - Explicit `remainingCrawlers`, `collapseDeaths`, hunter counts, or boss-kill counts reported in broadcasts, recaps, or floor announcements, always preserving population scope (all crawlers vs. floor/quadrant/bubble-specific) and reporting point.
- **Separate event chronology from recap reporting:** If a recap or broadcast reports an earlier event, record both when the underlying event occurred and when the broadcast reported it.

### 2. Full Top-10 Crawler Leaderboards (Floors 5–7, continuing #364)
Document **every canon-sourced Top-10 Crawler Leaderboard publication** (and any explicit leaderboard updates, leaks, or mid-floor revisions) across Floors 5–7:
- **Publication status & anchor:** Exact book/floor/chapter anchor, whether the publication is `draft` (tentative/leaked/unofficial) or `official`, and what triggered the publication or major shuffle (e.g., floor entry, quadrant/boss kills, Hunter kills, Masquerade survival, Floor 7 collapse).
- **Full `#1`–`#10` roster per publication:** For every slot `#1` through `#10` that online sources report, record:
  - Rank (`#1`–`#10`, explicitly noting any **ties**),
  - Crawler name (and species/affiliation if noted),
  - Level at publication (if stated; mark unknown rather than guessing),
  - Multiplied bounty / skull value (exact or bounded; mark unknown rather than guessing),
  - Notable rank changes, **deaths**, or **departures** (e.g., crawlers dropping off the Top 10 via death, deal, or point/bounty shifts).
- Record any unreported slots or missing fields honestly as unknowns rather than fabricating ranks, levels, or bounties.

### 3. Messages, Chat Channels & Scratchpad (Floors 5–7)
- **Chat channel unlocks & mechanics:**
  - Every new chat or messaging channel unlocked, modified, or restricted on Floors 5–7 — notably **Floor 6 Guild chat** (e.g., *Safehome Yolanda* guild hall/chat unlock), private chat, party chat, friend-list/external messaging, and any stated canon constraints (range/floor limits, cross-bubble or Hunting Grounds restrictions, mute/block, admin monitoring, or temporary lockouts).
- **Key private, party, guild, and external/admin message exchanges:**
  - Consequential message exchanges involving Carl, Princess Donut, Katia Grim, Mordecai, **Tserendolgor**, **Odette**, **Quasar**, **Prepotente**, **Bautista**, **Imani**, **Elle**, **Louis**, **Florin**, **Miriam Dom**, or Borant/Valtay/Syndicate admins/lawyers/showrunners.
  - For each exchange, capture: **sender**, **recipient(s) / audience**, **channel** (`private-chat | party-chat | guild-chat | external-legal | admin-system | written-note`), **content summary**, **trigger**, and **book/floor/chapter anchor**.
  - Never relabel spoken face-to-face dialogue, generic timeline history, or viewer broadcasts as Messages.
- **Carl's Scratchpad & Cookbook-adjacent notes:**
  - Any explicit HUD **Scratchpad** entries, personal HUD notes, or planning lists Carl writes or consults on Floors 5–7 (who can see them, what is recorded, and when).
  - Keep **the Dungeon Anarchist's Cookbook** (an in-world item with its own canon rules and previous-author entries, plus Carl's own Cookbook entries) **explicitly distinct** from a generic HUD Scratchpad unless online sources explicitly equate them.

### 4. Attribution, Causation & `#323` Notification Classification
- **Attribution:** On every claim, explicitly separate `owner` / `recipient` (`carl | donut | katia | party | guild:safehome-yolanda | all-crawlers | audience | other:<name>`), `subject` (exact broadcast/recap, metric, leaderboard publication, channel, message exchange, or note), and `witness` when relevant (e.g., Carl watching or hearing about a broadcast or non-Carl message does not make Carl its primary owner/recipient).
- **Causation:** Record `triggeredBy` (what caused the broadcast, metric milestone, leaderboard publication/shift, channel unlock, message exchange, or Scratchpad/Cookbook note) on **every** claim.
- **Notification Delivery (`#323` 5-Way Rubric):** Classify every broadcast, telemetry milestone, leaderboard publication, chat unlock, message exchange, and Scratchpad/note event using the exact 5-way rubric:
  1. `viewer-broadcast` (note whether Carl watched/heard it or whether it was audience-only),
  2. `personal-message-127` (sender → recipient private/party/guild/external message or HUD Scratchpad entry),
  3. `delivered-hud-notice` (explicit System/AI/Admin popup delivered to Carl; note `kind: achievement|quest|reward|progression|system|floor`, `severity: info|success|warning|critical`, and sourced verbatim text or `verbatim_notice_text_unrecorded`),
  4. `non-carl-recipient` (e.g., Donut-only, Katia-only, or another crawler's private message/alert), or
  5. `timeline-event-only-unestablished` (narration or third-party mention where HUD delivery to Carl is not established).

## Evidence and source rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access, do not ask the user to confirm claims against the books, and do not treat primary-text inspection as a prerequisite.

### Reputable online sources to consult
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/` (Books 4–5 recaps and character pages)
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/` (`Book_4_Chapter_Summaries`, `Book_5_Chapter_Summaries`, `Fifth_Floor`, `Sixth_Floor`, `Seventh_Floor`, `Top_Ten_List`, `Carl`, `Princess_Donut`, `Katia_Grim`, `Odette`, `Quasar`, `Prepotente`, `Tserendolgor`, `Daniel_Bautista`, `Mordecai`, `Safehome_Yolanda`, `Dungeon_Anarchist's_Cookbook`, `The_Butcher's_Masquerade`)
- **DCC Database:** `https://www.dccdatabase.com/wiki/`
- **Unofficial DCC Index (DCC Fansite):** `https://www.dccfansite.com/book/`
- **Bookworm AI Wiki:** `https://wiki.bookwormai.app/dungeon-crawler-carl/timeline`
- **Parapith Book Summaries:** `https://parapith.weebly.com/book-summaries/`
- **A Book Lover's Digest:** `https://www.abookloversdigest.com/` (Books 4–5 summaries)
- **Author / official pages:** `https://mattdinniman.com/`
- **Community discussions (`r/DungeonCrawlerCarl`):** acceptable only as `discussion` / `candidate` context or corroboration, never sole proof when unverified.

For every substantive claim, record:
- exact source page title and **exact URL** (copied verbatim, never shortened to a homepage or guessed),
- source kind (`wiki`, `fan-compendium`, `editorial`, `discussion`, `official-preview`) and trust (`corroborating` or `candidate`; reserve `primary` strictly for official publisher/author material actually inspected),
- locator where available (`book`, `chapter`, `section`, `timestamp`),
- what the source directly states, and any uncertainty, bound, or qualification.

### Confidence definitions
Keep source trust separate from claim confidence:
- `confirmed`: multiple credible, materially independent online sources, or exceptionally strong, specific evidence from one credible source, with no unresolved material conflict.
- `corroborated`: credible evidence supports the proposition, but is narrower, less specific, or less independent.
- `candidate`: plausible but weak, incomplete, or indirect support.
- `disputed`: credible sources materially conflict or significant ambiguity remains.

Count independent evidence chains, not URLs. Pages copying the same wiki summary are not independent corroboration. Never invent quotations, message text, viewer/bounty numbers, leaderboard ranks, dates, or causal relationships.

## Required safeguards

- **Do not leak Floor 8+ (Book 6+) spoilers** into Floors 5–7 findings; stop strictly at the end of Floor 7 / Book 5 Epilogue.
- **Do not duplicate Floor 4** (already covered in prior ledgers).
- **Keep each fact atomic:** Separate a broadcast appearance from an audience metric reading, a leaderboard publication from a subsequent rank-change event, a chat channel unlock from individual message exchanges, and a show invitation from acceptance or appearance.
- **Never infer missing numbers or zero defaults:** Preserve exact bounds (`>1,000,000`, `~10 minutes`, etc.) and mark unstated metrics, leaderboard slots, or message wording as unknown.
- **Keep semantic domains distinct:** Separate audience/Ratings metrics, floor population counts, Top-10 leaderboards, Patrons vs. Sponsorship, HUD Scratchpad vs. *Dungeon Anarchist's Cookbook*, and Messages (`#127`) vs. HUD Notices (`#323`) vs. spoken dialogue.
- **Optional two-pass split for thoroughness:** If covering Floors 5–7 in one pass risks truncation, you may run **Floor 5 (Book 4)** and **Floors 6–7 (Book 5)** in two passes using this same prompt.

## Output

Produce a detailed Markdown report organized clearly by floor (`Floor 5`, `Floor 6`, `Floor 7`) with:
1. **Executive Summary** (key broadcasts, audience/bounty milestones, Top-10 leaderboard publications, chat unlocks, consequential messages, and Scratchpad/Cookbook notes across Floors 5–7)
2. **Sources Registry** (complete table with `sourceId` in `src-...` format, exact title, **exact URL**, `kind`, and `trust`)
3. **Broadcasts, Recaps & Off-Dungeon Interviews (Floors 5–7)** — invitations, acceptances, appearances, recap episodes, and Floor 7 collapse coverage
4. **Audience Telemetry & Floor Population Counts (Floors 5–7)** — `viewers`, `followers`, `favorites`, `patrons`, `bounty`, `remainingCrawlers`
5. **Full Top-10 Crawler Leaderboards (Floors 5–7)** — every sourced publication (`draft` vs `official`) with `#1`–`#10` rosters, levels, multiplied bounties, ties, and deaths/departures
6. **Messages, Chat Channels & Scratchpad / Cookbook Notes (Floors 5–7)** — channel unlocks/mechanics, sender→recipient exchanges, and Scratchpad vs. Cookbook notes
7. **Delivery Channel Classification (`#323` 5-Way Rubric)**
8. **Strongly Established Claims**
9. **Unknowns / Evidence Gaps**
10. **Contradictions**

Do not produce YAML or JSON.
