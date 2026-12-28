# Stage 1 Research — Floor System, Rules, Countdowns & Narrative Spine (Books 3–5 / Floors 4–7)

## Purpose

Produce an evidence-rich Markdown research report covering the **foundational floor structure, floor-specific rules & mechanics, collapse countdowns, crawler population telemetry, and chronological narrative/encounter chapter spine** across **Books 3–5 (Floors 4–7)** for **Issue #354**.

This report serves as the **chronological backbone** for compiling Floors 4–7 in downstream work — every later domain (equipment, reward boxes, sponsors, party/pets, skills/magic, achievements/quests, broadcasts, and messages) will anchor onto the chapter milestones, floor boundaries, and countdown checkpoints established here.

Scope:
- **Book 3** (*The Dungeon Anarchist's Cookbook*): **Floor 4** (*The Iron Tangle*)
- **Book 4** (*The Gate of the Feral Gods*): **Floor 5** (*The Bubbles*)
- **Book 5** (*The Butcher's Masquerade*): **Floor 6** (*The Hunting Grounds*) & **Floor 7** (*The Seventh Floor* / *The Great Race*)

**Strict Upper Cap:** Stop at the end of **Floor 7** (Prepotente breaking the floor and crawlers descending the stairs to Floor 8). **Do not include Floor 8+ (Book 6+) events, rules, or spoilers.**

This is canon research, not CCI modeling. Do not produce YAML/JSON, runtime event names, UI layouts, or implementation recommendations.

## Research scope

Investigate across Books 3–5 (Floors 4–7):

### 1. Floor Identity, Entry & Stairwell Descent Boundaries (Floors 4–7)
For each floor (`Floor 4` through `Floor 7`), document:
- **Canonical floor name(s)** and book/chapter range (e.g., Floor 4 = *The Iron Tangle*, Book 3 Ch. 1–end; Floor 5 = *The Bubbles*, Book 4; Floor 6 = *The Hunting Grounds*, Book 5; Floor 7 = *The Seventh Floor*, Book 5 epilogue/closing chapters),
- **Floor entry anchor:** Exact book/chapter where Carl & Donut arrive on the floor, initial safe-room/starting-zone conditions, and any immediate AI/system welcome notice,
- **Stairwell unlock & descent anchor:** Exact book/chapter where the stairwell to the next floor opens/unlocks and when Carl & Donut descend (including any pre-descent cutoff or forced collapse evacuations).

### 2. Floor-Specific Rules & System Mechanics (Floors 4–7)
Document all canon-sourced system rules, structural mechanics, and mid-floor rule changes/exploits introduced on each floor:
- **Floor 4 (*The Iron Tangle*):** Colored subway/train lines, numbered vs. named stations, directional/transfer mechanics, Abyssal line / nothingness rules, conductor & train-control mechanics, station-boss / stairwell rules, Nightmare Express mechanics, and how the Tangle's structural collapse works.
- **Floor 5 (*The Bubbles*):** Multi-quadrant / multi-biome bubble layout (air, earth, water, fire/sub-bubbles), bubble-wall barrier & Gate of the Feral Gods merge mechanics, safe-room / guild-hall / faction rules, and boss/stairwell progression rules.
- **Floor 6 (*The Hunting Grounds*):** Off-world Hunter vs. Crawler engagement rules, Hunter tracking/safe-zone/castle rules, faction/guild hunting mechanics, *The Butcher's Masquerade* event rules and entry/survival conditions, and stairwell unlock mechanics.
- **Floor 7 (*The Seventh Floor*):** The AI/Borant's intended floor structure/rules (the race/maze premise) versus **Prepotente's exploit** that breaks the floor in minutes and forces immediate stairwell access to Floor 8.

### 3. Floor Collapse Countdowns & Phase Breaks (Floors 4–7)
For each floor, record every sourced **collapse timer / remaining time** reading:
- **Initial floor duration** when the floor opens (exact days/hours/minutes when stated, or explicitly note if unstated),
- **Mid-floor remaining-time checkpoints** with exact book/chapter anchors and any timer accelerations, pauses, or phase breaks (e.g., Floor 5 bubble-merge countdowns, Floor 6 Masquerade countdown vs. floor collapse timer, Floor 7's near-instant collapse),
- Distinguish **exact stated values** from **approximate/bounded statements** (e.g., "about three days left") — never invent exact timestamps when sources only give bounds.

### 4. Crawler Population & Survival Telemetry (Floors 4–7)
Record every sourced **surviving crawler count** (and notable mass-casualty / hunter casualty counts when stated by the AI or recaps):
- Population entering each floor,
- Mid-floor population checkpoints (with exact book/chapter anchors),
- Population surviving descent to the next floor.
- Keep floor-scoped exact numbers distinct from rough estimates or unstated figures.

### 5. Chronological Narrative & Encounter Chapter Spine (Floors 4–7)
Provide a clean, chapter-anchored **chronological spine of major plot beats, location transitions, and boss/faction encounters** for each floor so downstream domain ledgers can sequence events unambiguously:
- **Focus on structural milestones** (zone/station arrivals, major faction/NPC encounters, boss fights, catastrophe/exploit turning points, safe-room/Desperado Club/guild transitions, Masquerade sequence, Prepotente's Floor 7 break).
- **Do not duplicate** exhaustive equipment stats, reward-box opening chains, or sponsor rosters (those are already captured in dedicated Floors 1–7 ledgers); reference them only briefly where they mark a major chapter anchor.

### 6. Attribution & `#323` Notification Delivery Classification
For every system announcement, floor-entry welcome, rule notice, countdown alert, or collapse warning, classify how Carl learned of it using the **5-way `#323` delivery rubric**:
1. `delivered-hud-notice` (note `kind: floor|system|quest|progression|achievement|reward|skill`, `severity: info|success|warning|critical`, and sourced verbatim notice text or `verbatim_notice_text_unrecorded`),
2. `viewer-broadcast` (syndicate/recap/audience broadcast rather than a personal HUD notice),
3. `personal-message-127` (chat/private message from another crawler, Mordecai, admin, or sponsor),
4. `non-carl-recipient` (notice delivered only to Donut, Katia, or another crawler), or
5. `timeline-event-only-unestablished` (timeline fact whose HUD delivery is not established by sources).

## Evidence and source rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access, do not ask the user to confirm claims against the books, and do not treat primary-text inspection as a prerequisite.

### Reputable online sources to consult
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/` (Books 3–5 recaps, floor guides, and character pages)
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/Fourth_Floor`, `Fifth_Floor`, `Sixth_Floor`, `Seventh_Floor`, `The_Iron_Tangle`, `The_Dungeon_Anarchist%27s_Cookbook`, `The_Gate_of_the_Feral_Gods`, `The_Butcher%27s_Masquerade`, and related floor/location/event pages
- **DCC Database:** `https://www.dccdatabase.com/wiki/`
- **Unofficial DCC Index (DCC Fansite):** `https://www.dccfansite.com/book/`
- **Bookworm AI Wiki:** `https://wiki.bookwormai.app/dungeon-crawler-carl/timeline`
- **Parapith Book Summaries:** `https://parapith.weebly.com/book-summaries/`
- **A Book Lover's Digest:** `https://www.abookloversdigest.com/` (Books 3–5 summaries)
- **Community discussions (`r/DungeonCrawlerCarl`):** acceptable only as `discussion` / `candidate` context or corroboration, never sole proof when unverified.

For every substantive claim, record:
- exact source page title and **exact URL** (copied verbatim, never shortened to a homepage or guessed),
- source kind (`wiki`, `fan-compendium`, `editorial`, `discussion`, `official-preview`) and trust (`corroborating` or `candidate`; reserve `primary` strictly for official publisher/author material actually inspected),
- locator where available (`book`, `chapter`, `section`),
- what the source directly states, and any uncertainty or bound.

### Confidence definitions
- `confirmed`: multiple credible, materially independent online sources, or exceptionally strong, specific evidence from one credible source, with no unresolved material conflict.
- `corroborated`: credible evidence supports the proposition, but is narrower, less specific, or less independent.
- `candidate`: plausible but weak, incomplete, or indirect support.
- `disputed`: credible sources materially conflict or significant ambiguity remains.

## Required safeguards

- **Do not leak Floor 8+ (Book 6+) spoilers** into Floors 4–7 findings.
- **Do not invent exact chapter numbers, countdown durations, or crawler population counts** when online sources are silent — explicitly record them as unknown or bounded.
- **Keep floor entry, rule announcements, countdown checkpoints, population readings, narrative anchors, and stairwell descents as distinct atomic facts** with their own chapter anchors.

## Output

Produce a detailed Markdown report organized clearly by floor (`Floor 4` through `Floor 7`) with:
1. **Executive Summary** (floor names, chapter spans, starting/ending population & timer overview across Floors 4–7)
2. **Sources Registry** (complete table with `sourceId`, exact title, **exact URL**, `kind`, and `trust`)
3. **Floor 4 (*The Iron Tangle* — Book 3):** Boundaries, Rules & Mechanics, Collapse Countdowns, Population Telemetry, Chronological Chapter Spine
4. **Floor 5 (*The Bubbles* — Book 4):** Boundaries, Rules & Mechanics, Collapse Countdowns, Population Telemetry, Chronological Chapter Spine
5. **Floor 6 (*The Hunting Grounds* — Book 5):** Boundaries, Rules & Mechanics, Collapse Countdowns, Population Telemetry, Chronological Chapter Spine
6. **Floor 7 (*The Seventh Floor* — Book 5):** Boundaries, Intended Rules vs. Prepotente's Exploit, Instant Collapse & Descent
7. **Delivery Channel Classification (`#323` 5-Way Rubric)**
8. **Strongly Established Claims**
9. **Unknowns / Evidence Gaps**
10. **Contradictions**

Do not produce YAML or JSON.
