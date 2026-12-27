# Stage 1 Research — Reward Boxes, Opening Causation & Crawler Stats/Vitals (Books 1–5 / Floors 1–7)

## Purpose

Produce an evidence-rich Markdown research report covering two closely linked canon lifecycles across **Books 1–5 (Floors 1–7)** for **Issue #350**:
1. **Reward Boxes & Opening Causation (Floors 1–7):** Every sourced Achievement Box, Quest Box, Loot Box, Boss Box, Fan Box, and Sponsor Box awarded to Carl, Princess Donut, or Katia — with exact **trigger/causation**, **recipient vs. inventory holder**, **award**, **temporal lock/unlock**, **opening**, and **contents** anchors.
2. **Crawler Stats, Level & Vitals Snapshots (Floors 3–7; verify Floors 1–2 gaps):** Every explicitly stated numeric or bounded reading of **Level, Attributes (Strength, Dexterity, Constitution, Intelligence, Charisma), HP/Max HP, Mana/Max Mana, Stamina/Max Stamina, XP, and Available Stat Points** for Carl (and where explicitly stated, Princess Donut and Mongo).

**Attached Manifest:** Use the accompanying `boxes-stats-vitals-manifest.md` (deterministic Floors 1–3 baseline) so you:
- **Do not duplicate** the 6 already-authored boxes (Bucket A1) or the 11 stat/level events + 17 stat/vital observations (Bucket A2),
- **Audit Bucket B** (the 42 unlinked Floors 1–3 achievements and box-mentioning events, plus the critical Floor 3 `0`-observation stat/vital gap), and
- **Expand into Bucket C** across Floors 4–7 (Books 3–5).

Scope:
- **Book 1** (*Dungeon Crawler Carl*): Floor 1 & Floor 2
- **Book 2** (*Carl's Doomsday Scenario*): Floor 3 (*The Over City*)
- **Book 3** (*The Dungeon Anarchist's Cookbook*): Floor 4 (*The Iron Tangle*)
- **Book 4** (*The Gate of the Feral Gods*): Floor 5 (*The Bubbles*)
- **Book 5** (*The Butcher's Masquerade*): Floor 6 (*The Hunting Grounds*) & Floor 7 (*The Great Race*)

Note: Our prior Sponsors & Patrons pass (PR #345) already covered formal Sponsorship contracts and Sponsor Interest mechanics. **Do not repeat Sponsorship contract tables** — focus on **Box award/lock/opening/contents lifecycles** and **Stats/Level/Vitals readings**.

This is canon research, not CCI modeling. Do not produce YAML/JSON, runtime event names, UI layouts, or implementation recommendations.

## Research scope

### 1. Reward Boxes & Opening Causation (Floors 1–7)
- **Audit Floors 1–3 gaps (Bucket B):**
  - **Floor 1:** Missing entry/tutorial/boss boxes (e.g., Bronze Pet Box from `Crazy Cat Lady`, Legendary Pet Box from `Trailblazing Crazy Cat Lady`, Boss/Quest Boxes, Gold/Platinum/Legendary Achievement Boxes).
  - **Floor 2:** Currently has **0** authored boxes — catalog every sourced Floor 2 Achievement Box, Quest Box, Boss Box, or Fan Box for Carl and Donut.
  - **Floor 3:** Catalog Carl's and Donut's Quest Boxes, Upgraded Quest Boxes (Ch. 13), Boss/Achievement Boxes, and confirm the exact **Bandit achievement → Celestial Quest Box upgrade → Borant veto** chronology (confirming Carl never kept or opened the vetoed Celestial Quest Box).
- **Expand across Floors 4–7 (Bucket C):** Catalog every sourced Reward Box, Achievement Box, Quest Box, Boss Box, Fan Box, and Sponsor Box awarded to Carl, Princess Donut, or Katia.
- **Required fields per box (never collapse lifecycle stages):**
  - **`recipient`** (`carl | donut | katia | party | other:<name>`) and **`inventoryHolder`** (who physically holds the box — never assign Donut's personal box to Carl's inventory),
  - **`triggeredBy`**: exact trigger category (`achievement | quest | sponsor | fan-vote | system-rule | boss-kill`) + **exact achievement/quest/sponsor name**,
  - **Exact box name & tier** (e.g., `Bronze Pet Box`, `Legendary Pet Box`, `Gold Fan Box`, `Platinum Quest Box`, `Celestial Box`),
  - **Award chapter anchor** (book/floor/chapter),
  - **Temporal lock / unlock anchor** (if locked — e.g., 30-hour lock on Floor 3 Gold Fan Boxes),
  - **Opening anchor** (book/floor/chapter when opened, or explicitly `unopened` / `vetoed` / `opening_chapter_unrecorded`),
  - **Contents** (exact items, gold, potions, or skills/spells received when opened, or `contents_unrecorded`),
  - **`#323` 5-Way Notification Delivery classification**.

### 2. Crawler Stats, Level & Vitals Snapshots (Floors 3–7; verify Floors 1–2 Vitals)
- **Close the Floor 3 Gap (Book 2):** Floor 3 currently has **0** stat/vital observations and only `evt-f3-carl-level-27` (end of Floor 3). Find every explicitly stated Floor 3 reading for Carl:
  - Intermediate level-ups between Level 13 (end of Floor 2) and Level 27 (end of Floor 3),
  - Race (`Primal`) and Class (`Compensated Anarchist`) selection stat bonuses/effects in Book 2,
  - Explicit **Strength, Dexterity, Constitution, Intelligence, Charisma** readings (base vs. gear-modified if stated),
  - Explicit **Health (HP), Mana (MP), Stamina** readings, **XP**, and **Available Stat Points**.
- **Verify Floors 1–2 Vitals gaps:** Check if any explicitly stated **Health (HP)** or **Stamina** numbers exist on Floors 1–2 (currently Health and Stamina are `ABSENT` on Floors 1–3, and Mana is only recorded at `3 / 3` on Floor 1 Ch. 6).
- **Expand across Floors 4–7 (Books 3–5):** Capture every explicitly stated Level, Attribute, HP/Mana/Stamina, XP, and Available Stat Point snapshot for **Carl** (and where explicitly stated, **Princess Donut** and **Mongo**).
- **Strict honesty rule:** Never interpolate, estimate, or calculate unstated attribute totals or HP/Mana formulas when sources do not state them explicitly. Record exact numbers or explicit bounds (`>20`, `at least 50`) only as stated by sources.

### 3. `#323` Notification Delivery Rubric
For every box award, unlock, level-up, or stat/class milestone, classify delivery using the 5-way rubric:
1. `delivered-hud-notice` (note `kind`, `severity`, and verbatim text or `verbatim_notice_text_unrecorded`),
2. `viewer-broadcast`,
3. `personal-message-127`,
4. `non-carl-recipient`, or
5. `timeline-event-only-unestablished`.

## Evidence and source rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access, do not ask the user to confirm claims against the books, and do not treat primary-text inspection as a prerequisite.

### Reputable online sources to consult
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/book-1/recap/` (and related Book 1–5 recap / character pages on `spoilerfreecarl.com`)
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/Carl`, `Princess_Donut`, `Mongo`, `Loot_Boxes`, `Floor_1_Achievements`, `Floor_2_Achievements`, `Floor_3_Achievements`, `Floor_1` through `Floor_7`, `Stats`, `Attributes`
- **DCC Database:** `https://www.dccdatabase.com/wiki/`
- **Unofficial DCC Index (DCC Fansite):** `https://www.dccfansite.com/book/`
- **Bookworm AI Wiki:** `https://wiki.bookwormai.app/dungeon-crawler-carl/timeline`
- **Parapith Book Summaries:** `https://parapith.weebly.com/book-summaries/`
- **A Book Lover's Digest:** `https://www.abookloversdigest.com/post/dungeon-crawler-carl-book-1` (plus Books 2–5 summaries and quick-reference character level tables)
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

- **Do not leak Floor 8+ (Book 6+) spoilers** into Books 1–5 findings.
- **Never collapse award, lock/unlock, opening, and contents** into a single chapter or event when they occur at different times.
- **Never conflate recipient, inventoryHolder, and witness** (e.g., Donut's Quest Box belongs to Donut, not Carl; Quan Ch's Celestial Box is witnessed/heard of, not owned by Carl).
- **Never compute or extrapolate unstated stats/HP/Mana** — report only explicitly sourced values or bounds.

## Output

Produce a detailed Markdown report organized clearly by floor (`Floor 1` through `Floor 7`) with:
1. **Executive Summary** (highlighting newly recovered Floors 1–3 boxes, Floor 3+ stats/vitals coverage, and Floors 4–7 summary)
2. **Sources Registry** (complete table with `sourceId`, exact title, **exact URL**, `kind`, and `trust`)
3. **Manifest Bucket B Resolution (Floors 1–3 Unlinked Achievements & Box Candidates)**
4. **Reward Box Lifecycle Catalog (Floors 1–7)** — table + per-floor breakdown separating award, lock/unlock, opening, contents, recipient, and `triggeredBy`
5. **Crawler Stats, Level & Vitals Progression (Floors 1–7)** — chronological per-floor snapshots for Carl (plus Donut & Mongo where stated)
6. **Delivery Channel Classification (`#323` 5-Way Rubric)**
7. **Strongly Established Claims**
8. **Unknowns / Evidence Gaps**
9. **Contradictions**

Do not produce YAML or JSON.
