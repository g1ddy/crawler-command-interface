# Stage 1 Research — Chronology, Chapter-Anchor & Cross-Domain Dependency Audit (Books 3–5 / Floors 4–7)

## Purpose

Produce an evidence-rich Markdown canon audit report covering **Chronology, Chapter-Anchor Resolution, Causal Dependencies, and Intra-/Cross-Floor Sequence Validation** across **Books 3–5 (Floors 4–7)** for **Issue #361** (*“Floors 4–7 Audit: Floor-by-Floor Event Dependency, Chronology & Sequence Validation”*).

Scope:
- **Book 3** (*The Dungeon Anarchist's Cookbook*): **Floor 4** (*The Iron Tangle*)
- **Book 4** (*The Gate of the Feral Gods*): **Floor 5** (*The Bubbles*)
- **Book 5** (*The Butcher's Masquerade*): **Floor 6** (*The Hunting Grounds*) & **Floor 7** (*The Great Race* — Book 5 Epilogue)

**Strict Upper Cap:** Stop at the end of **Floor 7** (Prepotente breaking Floor 7 in the Book 5 Epilogue and the surviving 38,532 crawlers descending directly to Floor 8). **Do not include Floor 8+ (Book 6+) events, quests, achievements, reward openings, or spoilers.**

This is canon chronology and dependency research, not CCI code authoring. Do not produce YAML/JSON, runtime event names, UI layouts, or implementation recommendations.

## Audit Scope

Audit chronology, chapter anchors, and cross-domain causal dependencies across all six canon domains — **Floor System**, **Party & Pets**, **Skills & Magic**, **Achievements, Quests & Titles**, **Equipment, Boxes & Stats**, and **Broadcasts & Messages** — across Floors 4–7:

### 1. Chapter-Anchor Resolution (Unanchored & Misordered Events)
The existing Floors 4–7 timeline ledgers contain significant clusters of unanchored events (missing `chapter` numbers) that drifted to the bottom of each floor's sequence, plus chapter-order inversions. Resolve exact **book + chapter** anchors (or explicitly record `chapter_unstated` with tight before/after narrative bounds when online sources do not cite a chapter) for major unanchored events on every floor, including:

- **Floor 4 (Book 3 — 19 currently unanchored events):**
  - *Personal Space & Party/Pet milestones:* `Welcome to the Neighborhood!` achievement, merging the three Level-3 personal spaces into the Level-5 Royal Palace, equipping Mongo with the *Enchanted Mongoliensis Saddle*, Mongo's Level 14 / Level 23 / Level 26 milestones, and Episode 21's late-floor Top-10 Leaderboard reshuffle.
  - *Skills & Climax achievements:* Carl gaining *Marked for Death* via the *Ring of Divine Suffering*, Donut developing *Queasy Resistance*, Carl unlocking *Kept A Rollin'* and *Mentally Unstable Clothing Hoarder*, and the Floor 4 climax cluster (*Let There Be Chaos*, *Divine Epiphany*, *Indomitable*, *Smushed for Daddy*, *Hail Mary*, *Extinction Event*) relative to Ch. 31–34 (Grull, Nightmare Express, Station 36 stairwell unlock, descent).
  - *Titles:* Confirmation of Princess Donut's Blood Sultanate status and Royal Court carry-over titles on Floor 4.
- **Floor 5 (Book 4 — 19 currently unanchored events):**
  - *Entry & early-floor anchors:* *The Quarry Sees Another Spring* (triggered upon entering Floor 5 while ranked Top 10, currently stranded late in the Floor 5 ledger), *Stay Out of City Hall* quest acceptance, and *The Gate of the Feral Gods* quest acceptance.
  - *Quadrant conquest & Emberus sequence:* Exact chapter order of Bubble #543's four quadrant castles (including *The Necropolis of Anser* completion popping the bubble in Ch. 34) relative to Carl choosing to worship Emberus (*Adherent of Emberus* in Ch. 32, *Man of God* achievement, and *Find Out Who Killed My Son* deity quest), Mongo's Level 29 / shrapnel injury / Level 33 milestones, and Carl's *Sticky Feet* & *Super Spreader* passives.
  - *Floor 5 achievements:* Exact chapter anchors (or narrative bounds) for *Cannonball!*, *Wild Goose Chase!*, *Milquetoast*, *I was in the Pool!*, *Rock Bottom*, *Janet Jackson's Nipple*, *Soft Vore*, *Flex in the City*, and *Disarming Personality*.
- **Floor 6 (Book 5 — 31 currently unanchored events & 2 chapter inversions):**
  - *Early/mid-floor anchors & inversions:* Floor 6 Hunter rules (`Ch. 1` currently ordered after `Ch. 11`), *I Wanna Go Home!* (currently stranded after Ch. 77; verify its exact early-floor trigger window and resolve whether the canon window is 30 hours as recorded in `floor-6/achievements-quests-titles-research.yaml` or another bound), *You Crossed a Line You Didn't Even Know Was There*, *The Hand that Claws the Master* (first trigger vs. 35-kill total), *Bisected* (CrawlCon return), *The Vengeance of the Daughter — Part One of Two* acceptance, and Donut charming Pack Leader Kiwi.
  - *Creeping Apocalypse alignment:* Reconcile *The Creeping Apocalypse* quest issuance and failure (currently unanchored after Ch. 77) with its Ch. 48 dawn-to-sunset window (Miriam Dom's death at sunrise → quest issued → quest failed at sunset → 10-hour Blood Bars permanently activated).
  - *The Butcher's Masquerade & climax ordering (Ch. 66–77):* Resolve exact chapter sequence for *The Butcher's Masquerade* start (Ch. 66), Prepotente buying Seventh Floor Pole Position (Ch. 69 — currently inverted after Ch. 75), Donut performing *All Eyes on Me* (Ch. 69), Mongo Level 34 pageant (Ch. 70), *Oh Shit! A Country Boss!*, *The Scourge*, *The Vengeance of the Daughter — Part Two of Two* completion, Eva Sigrid forcing the *Enchanted Crown of the Sepsis Whore* onto Katia Grim (and Blood Sultanate succession lock), Samantha's independent flight and soul-crystal detonation against Diwata, Donut reverting Kiwi (Ch. 75) and leveling *Laundry Day* to 15 (Ch. 76), late-climax achievements (*Marked for Life*, *Apex Predator*, *Ménage à Quatro*), *Find Out Who Killed My Son* Update 1, Prepotente joining The Royal Court (Ch. 77), stowing pets in carriers, and early descent to Floor 7 (Ch. 77).
- **Floor 7 (Book 5 Epilogue — all 12 events unanchored, ~10-minute runtime):**
  - Establish the exact step-by-step intra-floor sequence across Floor 7's ~10-minute lifespan in the Book 5 Epilogue: (1) arrival in stacked pods & Leaderboard #3 *Platinum Venison Box*, (2) Mordecai's Slime transformation, (3) *The Great Race* rules reveal, (4) Donut's *Viper Queen* class selection & *Spit Poison* skill vs. Prepotente leaving The Royal Court, (5) Prepotente executing the Prince Rupert's drop exploit from the Pole Position Chamber, (6) Floor 7 disintegration / collapse and floor-wide achievements (*Fuck This Floor*, *Pacifist*, and verifying whether *Collective Bargaining* actually occurred on Floor 7 or is a wiki/TOC artifact), and (7) immediate drop into Floor 8.

### 2. Strict Cross-Domain Causal Dependency Verification
Verify that every prerequisite strictly precedes its dependent event in canon order, flagging any missing prerequisite or inverted ordering:
- **Equipment → Skill / Spell grants:**
  - *Ring of Divine Suffering* acquisition/equipping on Floor 4 → Carl gaining *Marked for Death*.
  - *Toe Ring of the Leprous Bandit* acquisition/equipping on Floor 5 → Carl gaining *Super Spreader*.
  - *Enchanted Obsidian Bracelet of the Raggle Rouser* acquisition/equipping on Floor 6 → Princess Donut gaining *Level 10 Fireball* (Ch. 23). Verify exact chapter and sequence of bracelet acquisition vs. spell unlock.
  - *Enchanted Mongoliensis Saddle* acquisition → equipping on Mongo (Floor 4).
  - *Enchanted Crown of the Sepsis Whore* forced onto Katia → Blood Sultanate succession conflict (Floor 6 climax).
- **Achievement / Quest / Kill → Reward Box Grant → Box Opening:**
  - Verify that every achievement unlock precedes its Reward Box grant, and distinguish **box earned** from **box opened** (especially Floor 4 climax boxes earned in Book 3 Ch. 31–34 and opened on Floor 5 in Book 4 Ch. 2).
- **Quest Lifecycle Chains:**
  - Verify strict `accepted → updated → completed / failed / expired / voided` order for *The Gate of the Feral Gods*, *Bubble 543 Quadrant Conquest*, *Stay Out of City Hall*, *Find Out Who Killed My Son* (Floor 5 issuance → Floor 6 Update 1), *The Vengeance of the Daughter* (Part One → Part Two), *The Creeping Apocalypse*, and *The Butcher's Masquerade*.
- **Party Membership & Pet Lifecycle:**
  - Verify Katia's membership window (joined Floor 4 → formally left The Royal Court in Book 5 Ch. 21 to lead Team Meadow Lark) so no post-Ch. 21 Floor 6 event misattributes her as an active Royal Court party member.
  - Verify Prepotente's brief membership window (joined Floor 6 Ch. 77 → left minutes into Floor 7 in Book 5 Epilogue) and its Party Leader handoff/reversion.
  - Verify Kiwi's minion window (charmed on Floor 6 → reverted to Ursine form in Book 5 Ch. 75).

### 3. Floor-Boundary Clarifications, Contradictions & Spoiler Hygiene
- **Floor-boundary splits:** Explicitly document events that span a floor transition so neither floor ledger misplaces them:
  - Floor 4 climax achievements/boxes (*Let There Be Chaos*, *Divine Epiphany*, *Indomitable*, *Smushed for Daddy*, *Hail Mary*, *Extinction Event*) earned on Floor 4 (Book 3 Ch. 31–34) vs. boxes opened on Floor 5 (Book 4 Ch. 2).
  - Floor 5 deity quest *Find Out Who Killed My Son* accepted on Floor 5 (Book 4 Ch. 32) vs. Update 1 triggered post-Masquerade on Floor 6 (Book 5 Ch. 76–77).
  - Floor 6 Pole Position purchase (Book 5 Ch. 69) & Prepotente party merge (Ch. 77) vs. Floor 7 Pole Position exploit & party departure (Book 5 Epilogue).
- **Timeline contradictions:** Flag any conflicting chapter numbers, sequence claims, or duplicate events across online sources (e.g., *Collective Bargaining* listed in Floor 7 wiki TOC without confirmed in-story text; differing chapter citations for Floor 4–6 achievements).
- **Floor 8+ spoiler boundary:** Flag and exclude any Book 6 / Floor 8+ consequences (e.g., Floor 8 quest outcomes, Floor 8 box openings, or post-descent Crown of the Sepsis Whore resolution).

### 4. Attribution, Causation & `#323` Notification Delivery Classification
- **Attribution & Causation:** For every audited chronology/dependency finding, record `subject`, `owner` (`carl | donut | katia | prepotente | party | all-crawlers | other:<name>`), and `triggeredBy` (`kill|action|quest|achievement|item|deity|floor-rule|party|broadcast|other:<detail>` or `unstated`).
- **Mandatory `#323` 5-Way Delivery Classification:** Classify every audited event using the exact `#323` rubric:
  1. `delivered-hud-notice` (note `kind: achievement|progression|skill|quest|reward|system|floor`, `severity: info|success|warning|critical`, and sourced verbatim notice text or `verbatim_notice_text_unrecorded`),
  2. `viewer-broadcast`,
  3. `personal-message-127`,
  4. `non-carl-recipient` (e.g., Donut-only, Katia-only, or Prepotente-only notices), or
  5. `timeline-event-only-unestablished` (underlying canon event whose HUD delivery to Carl is not explicitly established by online sources).

## Evidence and Source Rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access, do not ask the user to confirm claims against the books, and do not treat primary-text inspection as a prerequisite.

### Reputable Online Sources to Consult
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/` (Books 3–5 recaps and character pages)
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/` (`Book_3_Chapter_Summaries`, `Book_4_Chapter_Summaries`, `Book_5_Chapter_Summaries`, `Fourth_Floor`, `Fifth_Floor`, `Sixth_Floor`, `Seventh_Floor`, `Achievements`, `Floor_4_Achievements`, `Floor_5_Achievements`, `Floor_6_Achievements`, `Quests`, `Titles`, `Carl`, `Princess_Donut`, `Katia_Grim`, `Prepotente`, `Mongo`, `Samantha`)
- **DCC Database:** `https://www.dccdatabase.com/wiki/`
- **Unofficial DCC Index (DCC Fansite):** `https://www.dccfansite.com/book/`
- **Bookworm AI Wiki:** `https://wiki.bookwormai.app/dungeon-crawler-carl/timeline`
- **Parapith Book Summaries:** `https://parapith.weebly.com/book-summaries/`
- **A Book Lover's Digest:** `https://www.abookloversdigest.com/` (Books 3–5 summaries)
- **Community discussions (`r/DungeonCrawlerCarl`):** acceptable only as `discussion` / `candidate` context or corroboration, never sole proof when unverified.

For every substantive finding, record:
- exact source page title and **exact URL** (copied verbatim, never shortened to a homepage or guessed),
- source kind (`wiki`, `fan-compendium`, `editorial`, `discussion`, `official-preview`) and trust (`corroborating` or `candidate`; reserve `primary` strictly for official publisher/author material actually inspected),
- locator where available (`book`, `chapter`, `section`),
- what the source directly states about chapter anchor, ordering, or causal dependency, and any uncertainty or bound.

### Confidence Definitions
Keep source trust separate from claim confidence:
- `confirmed`: multiple credible, materially independent online sources, or exceptionally strong, specific evidence from one credible source, with no unresolved material conflict.
- `corroborated`: credible evidence supports the proposition, but is narrower, less specific, or less independent.
- `candidate`: plausible but weak, incomplete, or indirect support.
- `disputed`: credible sources materially conflict or significant ambiguity remains.

## Required Safeguards

- **Do not leak Floor 8+ (Book 6+) spoilers** into Floors 4–7 findings.
- **Never guess chapter numbers:** If online sources do not state an exact chapter number, explicitly record `chapter_unstated` and provide the tightest sourced before/after narrative bounds instead of inventing a chapter.
- **Keep each chronology/dependency finding atomic:** Separate chapter-anchor resolutions, causal-dependency links, sequence-order validations, floor-boundary clarifications, and contradiction resolutions into distinct, independently testable items.
- **Never infer HUD delivery from event occurrence:** Follow the `#323` rubric strictly — do not mark an event `delivered-hud-notice` unless an online source explicitly attests to System/AI/HUD delivery to Carl.
- **Optional two-pass split for thoroughness:** If covering all four floors in one pass risks truncation, you may run Floors 4–5 (Books 3–4) and Floors 6–7 (Book 5) in two passes using this same prompt.

## Output

Produce a detailed, structured Markdown audit report organized clearly by floor (`Floor 4` through `Floor 7`) with:
1. **Executive Summary** (counts of resolved chapter anchors, verified causal dependencies, flagged sequence inversions, floor-boundary clarifications, and unresolved gaps across Floors 4–7)
2. **Sources Registry** (complete table with `sourceId`, exact title, **exact URL**, `kind`, and `trust`)
3. **Floor 4 Chronology & Dependency Audit (Book 3 — The Iron Tangle)**
   - Resolved Chapter Anchors (for unanchored Floor 4 events)
   - Verified Cross-Domain Causal Chains & Sequence Order
   - Floor 4 → Floor 5 Boundary Clarifications (earned on Floor 4 vs. opened on Floor 5)
4. **Floor 5 Chronology & Dependency Audit (Book 4 — The Bubbles)**
   - Resolved Chapter Anchors (for unanchored Floor 5 events)
   - Quadrant Conquest vs. Emberus Quest & Equipment/Skill Causal Chains
   - Floor 5 → Floor 6 Boundary Clarifications
5. **Floor 6 Chronology & Dependency Audit (Book 5 — The Hunting Grounds)**
   - Resolved Chapter Anchors & Chapter-Inversion Corrections (including `Ch. 1` Hunter rules, `Ch. 23` Bracelet → Fireball, `Ch. 48` Creeping Apocalypse, and `Ch. 66–77` Butcher's Masquerade)
   - Cross-Domain Causal Chains (Equipment → Spell, Party/Minion Windows, Quest Chains, Climax Ordering)
   - Floor 6 → Floor 7 Boundary Clarifications
6. **Floor 7 Chronology & Dependency Audit (Book 5 Epilogue — The Great Race)**
   - Strict Intra-Floor ~10-Minute Sequence Validation (Arrival → Slime Shift → Class/Party Transitions → Prince Rupert's Drop Exploit → Collapse & Achievements → Floor 8 Descent)
   - Verification of *Collective Bargaining* and Floor 8 Spoiler Boundary
7. **Delivery Channel Classification (`#323` 5-Way Rubric)**
8. **Unknowns / Evidence Gaps** (events whose exact chapter remains `chapter_unstated` in online sources)
9. **Contradictions & Flagged Anomalies** (source disagreements, misplaced floor assignments, or suspected wiki artifacts)

Do not produce YAML or JSON.
