# Stage 1 Research — Broadcasts, Recaps, Audience Metrics, and Leaderboards (Books 1–3)

## Purpose

Produce an evidence-rich Markdown research report for Issue #322 (“Research and author broadcast and recap information”) and downstream Issue #321 (“Add Favorites and Patrons to the Ratings tab”), covering **Books 1–3 (Floors 1–4)**:
- **Book 1** (*Dungeon Crawler Carl*): Floor 1 & Floor 2
- **Book 2** (*Carl's Doomsday Scenario*): Floor 3 (The Over City)
- **Book 3** (*The Dungeon Anarchist's Cookbook*): Floor 4 (The Iron Tangle)

This is canon research, not CCI modeling. Do not produce YAML/JSON, runtime events, UI behavior, or implementation recommendations.

## Research scope

Investigate across Books 1–3 (Floors 1–4):
- **Recap episodes and broadcasts:** Named recap episodes, Dungeon Crawl shows, and broadcast milestones (e.g., *Dungeon Crawler After Hours with Odette*, *Shadow Boxer*, *Crawl Con* / syndicate broadcasts) with exact chronology and floor/chapter placement.
- **Chartable audience & Ratings metrics (Carl and Donut where stated):**
  - `viewers`, `followers`, `favorites`, `patrons`, `fameRank` / popularity rank, and explicit viewer deltas — recorded as point-in-time numeric readings (exact or bounded) so they can be charted over timeline sequence later.
  - Keep **Patrons** (audience members providing patronage) strictly distinct from **Sponsorship** agreements.
- **Chartable floor-wide population & progress counts:**
  - Explicit `remainingCrawlers` counts, `collapseDeaths`, and boss counts reported during broadcasts, recaps, or floor transitions, always preserving population scope (e.g., all crawlers vs. floor-specific) and reporting point.
- **Leaderboard & bounty snapshots:**
  - Top-crawler leaderboard rankings (`leaderboardRank`), skull/bounty values (`bounty`), and named rankings involving Carl, Donut, Katia, or notable rivals, distinguishing tentative/leaked rankings from official publications.
- **Invitations & broadcast appearances:**
  - Show invitations involving Carl, Donut, or Katia (distinguishing **invitation**, **acceptance**, and **actual appearance**, plus consequential terms).
- **Notification & delivery channel evidence (to support Issue #323):**
  - For each broadcast, recap, leaderboard update, or related milestone, explicitly note *how* Carl learned of it:
    1. Explicit **System/HUD notice delivered to Carl** (popup/AI alert),
    2. **Viewer-facing broadcast or recap** (note whether Carl watched/heard it or whether it was audience-only),
    3. **Personal message / chat / show invite** (belongs to Issue #127 Messages semantics), or
    4. **Narration / third-party mention only** (not a delivered HUD notification).

## Evidence and source rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access, do not ask the user to confirm claims against the books, and do not treat primary-text inspection as a prerequisite.

### Reputable online sources to consult
Use credible online Dungeon Crawler Carl reference sites we have used in prior research, such as:
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/book-1/recap/` (and related book recaps / character pages on `spoilerfreecarl.com`)
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/` (floor timelines, recap episodes, character pages, book summaries)
- **DCC Database:** `https://www.dccdatabase.com/wiki/`
- **Unofficial DCC Index (DCC Fansite):** `https://www.dccfansite.com/book/`
- **Bookworm AI Wiki:** `https://wiki.bookwormai.app/dungeon-crawler-carl/timeline`
- **Parapith Book Summaries:** `https://parapith.weebly.com/book-summaries/`
- **A Book Lover's Digest:** `https://www.abookloversdigest.com/post/dungeon-crawler-carl-book-1`
- **Author / official pages:** `https://mattdinniman.com/`
- **Community discussions (`r/DungeonCrawlerCarl`):** acceptable only as `discussion` / `candidate` context or corroboration, never sole proof when unverified.

For every substantive claim, record:
- the exact source page title and **exact URL** (copied verbatim, never shortened to a homepage or guessed),
- source kind (`wiki`, `fan-compendium`, `editorial`, `discussion`, `official-preview`) and trust (`corroborating` or `candidate`; reserve `primary` strictly for official publisher/author material actually inspected),
- locator where available (`book`, `chapter`, `section`, `timestamp`),
- what the source directly states, and
- any uncertainty, bound, or qualification.

### Confidence definitions
Keep source trust separate from claim confidence:
- `confirmed`: available online evidence establishes the proposition strongly enough for this workflow (multiple credible, materially independent online sources, or exceptionally strong, specific evidence from one credible source, with no unresolved material conflict). This does not mean the novel was inspected.
- `corroborated`: credible evidence supports the proposition, but is narrower, less specific, less independent, or otherwise not strong enough for `confirmed`.
- `candidate`: plausible but weak, incomplete, indirect, or insufficiently traceable support.
- `disputed`: credible sources materially conflict or significant ambiguity remains unresolved.

Count independent evidence chains, not URLs. Pages copying the same wiki summary are not independent corroboration. Never invent quotations, locators, numbers, dates, rankings, or causal relationships.

## Required safeguards

- **Do not leak Floor 5+ (Book 4+) spoilers** into Books 1–3 findings.
- **Separate event chronology from recap reporting:** If a recap episode on Floor 2 or 3 summarizes an earlier Floor 1 event, record both when the underlying event occurred and when the recap reported it; never move the original event's chronology to the recap date.
- **Keep semantic domains separate:** Audience/Ratings metrics (`viewers`, `followers`, `favorites`, `patrons`), leaderboard/bounty snapshots, and floor-wide population counts (`remainingCrawlers`) must remain distinct.
- **Never infer missing numbers or zero defaults:** Do not infer Favorites or Patrons from viewer counts, popularity prose, or reactions; do not treat unreported values as `0`.
- **Keep Patrons distinct from Sponsorship:** A patron count or audience interest does not establish a sponsor relationship or sponsorship contract.
- **Preserve bounds honestly:** If a source says "over 100,000 viewers" or "under 10 million crawlers remaining", record the exact bound/qualifier rather than converting it to an exact integer.
- **Distinguish invitation, acceptance, and appearance:** Receiving an invite to Odette's show is not the same event as accepting it or appearing on air.
- **Do not infer HUD notification delivery from event type:** Only mark a fact as a delivered HUD/System notification if the source explicitly establishes Carl received/saw a notice.

## Research questions

1. Which recap episodes and broadcast shows appear in Books 1–3 (Floors 1–4), and at which book/floor/chapter anchor does each occur?
2. What exact or bounded audience metrics (`viewers`, `followers`, `favorites`, `patrons`, `fameRank`) are explicitly reported for Carl (and Donut, noted separately) at each point across Books 1–3?
3. What explicit `remainingCrawlers`, `collapseDeaths`, or floor-wide boss-kill counts are reported in recaps, broadcasts, or floor announcements across Floors 1–4?
4. Which leaderboard rankings and bounty snapshots are reported across Floors 1–4, and which are tentative/leaked vs. officially published?
5. Which show invitations, acceptances, and appearances occur for Carl, Donut, or Katia in Books 1–3, and what consequential terms are stated?
6. For each broadcast/recap/leaderboard/metric milestone, what does the evidence say about **how Carl learned of it** (System/HUD popup, watched broadcast, personal message, or audience-only/unseen)?
7. Which numbers, dates, rankings, or attributions remain unknown, ambiguous, or disputed across online sources?

## Output

Produce a detailed Markdown report organized clearly by floor (Floor 1, Floor 2, Floor 3, Floor 4) with:
1. Executive Summary
2. Sources (complete registry with exact URLs, kind, and trust)
3. Recap Episodes & Broadcast Chronology (Floors 1–4)
4. Chartable Audience & Ratings Metrics (`viewers`, `followers`, `favorites`, `patrons`, `fameRank`)
5. Chartable Floor Population & Collapse Counts (`remainingCrawlers`, `collapseDeaths`, bosses)
6. Leaderboard & Bounty Snapshots
7. Invitations, Acceptances, and Appearances
8. Delivery Channel Classification (HUD Notice vs. Viewer Broadcast vs. Message vs. Narration — for Issue #323)
9. Strongly Established Claims
10. Unknowns / Evidence Gaps
11. Contradictions
12. Targeted Verification Queue (optional online follow-ups; never require physical-book access)

Do not produce YAML or JSON.
