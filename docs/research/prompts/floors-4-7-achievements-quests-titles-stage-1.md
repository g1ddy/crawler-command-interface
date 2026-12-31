# Stage 1 Research — Achievements, Quests, Titles & Award Causation (Books 3–5 / Floors 4–7)

## Purpose

Produce an evidence-rich Markdown research report covering **Achievements, Quests, Titles, and Award Box Causation** for Carl, Princess Donut, Katia Grim, and The Royal Court of Princess Donut across **Books 3–5 (Floors 4–7)** for **Issue #357**.

Scope:
- **Book 3** (*The Dungeon Anarchist's Cookbook*): **Floor 4** (*The Iron Tangle*)
- **Book 4** (*The Gate of the Feral Gods*): **Floor 5** (*The Bubbles*)
- **Book 5** (*The Butcher's Masquerade*): **Floor 6** (*The Hunting Grounds*) & **Floor 7** (*The Great Race*)

**Strict Upper Cap:** Stop at the end of **Floor 7** (Prepotente breaking Floor 7 and crawlers descending to Floor 8). **Do not include Floor 8+ (Book 6+) achievements, quests, titles, reward boxes, or spoilers.**

This is canon research, not CCI modeling. Do not produce YAML/JSON, runtime event names, UI layouts, or implementation recommendations.

## Research scope

Investigate across Books 3–5 (Floors 4–7):

### 1. Achievements & Award Box Causation (Floors 4–7)
For **Carl**, **Princess Donut**, **Katia Grim** (while in-party on Floors 4–6 Ch. 21), and **party-wide** grants, document every canon-sourced achievement unlocked on Floors 4–7:
- **Exact achievement name** and **recipient** (`carl | donut | katia | party | other:<name>`),
- **Book / floor / chapter anchor** and the **triggering action** (e.g., killing a named boss/mob, triggering a unique dungeon mechanic, surviving a floor crisis, breaking a rule or world record, deity interaction, or Prize Carousel / Masquerade feat),
- **Explicit Reward Box causation:** Whenever an achievement grants one or more Reward Boxes (e.g., Bronze, Silver, Gold, Platinum, Legendary, Celestial, Spicy, Deity, Fan, or Sponsor boxes — including exact box name, tier/rarity, and count), explicitly record the **achievement → box** link so it can be reconciled against the Floors 4–7 reward-box ledger (`boxes-stats-vitals-research.yaml`). If an achievement grants no box (or the box tier is unstated), explicitly state that.
- **Verbatim AI notification text:** Preserve exact System AI announcement text whenever online sources quote it directly; otherwise mark `verbatim_notice_text_unrecorded`.

### 2. Quests Lifecycle: Accepted, Updated, Completed, Failed (Floors 4–7)
Document every canon-sourced quest across Floors 4–7 — including **floor-wide mandatory world quests**, **deity/patron quests**, **train/quadrant/boss quests**, and **personal/party side quests**:
- **Exact quest name**, **quest scope** (`personal | party | world | deity | guild`), and **recipient / participants** (`carl | donut | katia | party | all-crawlers`),
- **Distinct lifecycle transitions** kept as separate atomic facts with their own chapter anchors:
  - **Acceptance / Issuance** (who issued it, stated objectives, time limit or failure penalty),
  - **Major Updates / Stage Completions** (e.g., quadrant castles conquered on Floor 5, train/station objectives on Floor 4, Hunter/Masquerade objectives on Floor 6),
  - **Resolution** (`completed | failed | expired | voided`, exact outcome, and any **quest → reward box / stat / title / penalty causation**, such as *The Creeping Apocalypse* failure activating Blood Bars, or *The Butcher's Masquerade* / *Gate of the Feral Gods* outcomes),
- **Floor 7 note:** Explicitly verify whether any Floor 7 quest (e.g., *The Great Race* floor objective) or achievement was issued/completed/voided during Floor 7's ~10 minutes before Prepotente's collapse.

### 3. Titles & Honors (Floors 4–7)
Document every canon-sourced **Title** granted to Carl, Princess Donut, or Katia on Floors 4–7 (or notable title changes/upgrades):
- **Exact title name** and **recipient** (`carl | donut | katia`),
- **Grant trigger** (achievement, quest, deity service, kill feat, or showrunner designation),
- **Stated mechanical effects / buffs / debuffs** (stat bonuses, skill bonuses, faction/deity flags, bounty multipliers, or cosmetic-only), explicitly marking unstated effects as unknown rather than guessing.

### 4. Attribution, Causation & `#323` Notification Classification
- **Attribution:** Explicitly separate `owner` / `recipient` (`carl | donut | katia | party | other:<name>`), `subject` (the exact achievement, quest, or title name), and `witness` (e.g., Carl hearing about Donut's or Katia's achievement/title does not make Carl its recipient).
- **Causation:** Record both `triggeredBy` (what caused the achievement, quest, or title) and `grantsReward` (any reward box, title, skill, or penalty caused by it) on every claim.
- **Notification Delivery (`#323` 5-Way Rubric):** Classify every achievement, quest, and title event using the exact 5-way rubric:
  1. `delivered-hud-notice` (note `kind: achievement|quest|reward|progression|system|floor`, `severity: info|success|warning|critical`, and sourced verbatim notice text or `verbatim_notice_text_unrecorded`),
  2. `viewer-broadcast`,
  3. `personal-message-127`,
  4. `non-carl-recipient` (e.g., Donut-only or Katia-only achievement/title alert), or
  5. `timeline-event-only-unestablished`.

## Evidence and source rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access, do not ask the user to confirm claims against the books, and do not treat primary-text inspection as a prerequisite.

### Reputable online sources to consult
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/` (Books 3–5 recaps and character pages)
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/Achievements`, `Floor_4_Achievements`, `Floor_5_Achievements`, `Floor_6_Achievements`, `Quests`, `Titles`, `Carl`, `Princess_Donut`, `Katia_Grim`, `Book_3_Chapter_Summaries`, `Book_4_Chapter_Summaries`, `Book_5_Chapter_Summaries`, `Fourth_Floor` through `Seventh_Floor`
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
- **Do not invent exact reward box tiers, quest wording, or title buffs** when online sources are silent — explicitly record them as unknown.
- **Keep each transition atomic:** Never bundle multiple achievements, or a quest's acceptance and completion, into a single claim.
- **Optional two-pass split for thoroughness:** If covering all four floors in one pass risks truncation, you may run Floors 4–5 (Books 3–4) and Floors 6–7 (Book 5) in two passes using this same prompt.

## Output

Produce a detailed Markdown report organized clearly by floor (`Floor 4` through `Floor 7`) with:
1. **Executive Summary** (key achievements, mandatory/major quests, titles, and reward-box causation across Floors 4–7)
2. **Sources Registry** (complete table with `sourceId`, exact title, **exact URL**, `kind`, and `trust`)
3. **Achievements & Reward Box Causation (Floors 4–7)** — organized by floor with recipient, trigger, granted box(es), and verbatim AI text where sourced
4. **Quests Lifecycle (Floors 4–7)** — acceptance, stage updates, and completion/failure with outcomes and rewards/penalties
5. **Titles & Honors (Floors 4–7)** — recipient, trigger, and stated mechanical effects
6. **Delivery Channel Classification (`#323` 5-Way Rubric)**
7. **Strongly Established Claims**
8. **Unknowns / Evidence Gaps**
9. **Contradictions**

Do not produce YAML or JSON.
