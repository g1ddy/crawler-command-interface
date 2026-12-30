# Stage 1 Research — Skills, Magic & Crafting/Cookbook Progression (Books 3–5 / Floors 4–7)

## Purpose

Produce an evidence-rich Markdown research report covering **Skills, Magic/Spells, and Dungeon Anarchist's Cookbook / Crafting Progression** for Carl, Princess Donut, and Katia Grim across **Books 3–5 (Floors 4–7)** for **Issue #356**.

Scope:
- **Book 3** (*The Dungeon Anarchist's Cookbook*): **Floor 4** (*The Iron Tangle*)
- **Book 4** (*The Gate of the Feral Gods*): **Floor 5** (*The Bubbles*)
- **Book 5** (*The Butcher's Masquerade*): **Floor 6** (*The Hunting Grounds*) & **Floor 7** (*The Great Race*)

**Strict Upper Cap:** Stop at the end of **Floor 7** (Prepotente breaking Floor 7 and crawlers descending to Floor 8). **Do not include Floor 8+ (Book 6+) skills, spells, Cookbook recipes, or spoilers.**

This is canon research, not CCI modeling. Do not produce YAML/JSON, runtime event names, UI layouts, or implementation recommendations.

## Research scope

Investigate across Books 3–5 (Floors 4–7):

### 1. Skills Acquisition, Level-Ups, Caps & Specializations (Floors 4–7)
For **Carl**, **Princess Donut**, and **Katia Grim** (while in-party on Floors 4–6 Ch. 21, plus major Floor 6 class-endorsement skills where sourced), document every canon-sourced:
- **Newly acquired skills** (exact skill name, owner, book/floor/chapter anchor, and source trigger such as class/specialization, potion, book/tome, deity boon, guild/training, or equipment grant),
- **Skill level-ups & milestone tiers** (e.g., Carl's *Explosives Handling*, *Smush*, *Protective Shell*, *Iron Tangle / Sapper* skills, *Primal* uncapped skill-cap progression above Level 15; Donut's *Mascot*, *Cockroach*, *Singing*, *Magic Missile* / *Charisma*-linked skills; Katia's *Doppelganger* / *Monster Truck Driver* / *HAZMAT* skills),
- **Skill cap & mechanic rules** stated on Floors 4–7 (e.g., Primal race raising skill caps beyond 15, training guild halls, skill potions vs. natural leveling, and passive vs. active/utility distinctions),
- Keep **skill acquisition** and **subsequent level-ups** as distinct atomic facts with their own chapter anchors.

### 2. Magic & Spell Progression (Spell Inspector Metadata, Floors 4–7)
For **Carl**, **Princess Donut**, and **Katia Grim**, document every canon-sourced spell grant, spell level/tier upgrade, and spell mechanic across Floors 4–7:
- **Exact spell name** and **owner** (`carl | donut | katia`),
- **Acquisition trigger** (e.g., *Spellbook / Tome*, *Class / Race*, *Equipment-granted* such as a ring, hat, cloak, or gauntlet, *Deity boon*, or *Scroll/Consumable* — explicitly distinguish **permanently learned spells** from **item-granted spells** and **single-use scrolls**),
- **Spell Inspector fields** whenever canon-stated (and explicitly mark as unknown when silent — never invent numbers):
  - `level` / `tier` (e.g., Level 1 → Level 15+),
  - `manaCost` (exact or bounded),
  - `cooldown` and `duration`,
  - `school` / `mechanics` / `effect` (e.g., Donut's *Clockwork Triplicate*, *Magic Missile*, *Hole*, *Laundry Day*, *Atrocity*, *Banshee*, *Charmed* spells; Carl's *Protective Shell*, *Fireball*, *ember/fire* or *deity/boon* spells, *Scavenger's Daughter* / patch-granted spells if applicable on Floors 4–7).

### 3. Dungeon Anarchist's Cookbook & Crafting Progression (Floors 4–7)
Document Carl's crafting & Cookbook progression across Floors 4–7 (focusing on **knowledge, recipes, crafting tables, and skill synergy** rather than duplicating basic equipment inventory already captured in `#350`):
- **Cookbook acquisition & secrecy rule (Floor 4):** Carl's selection of the **25th Edition Dungeon Anarchist's Cookbook** (Prize Carousel, Book 3) as a hidden/secret artifact whose true nature cannot be disclosed to other crawlers or viewers,
- **Key Cookbook entries, recipes & crafting milestones (Floors 4–6):** Major recipes, alchemical/explosive techniques, bomb/sapper crafting table unlocks, and prior-author notes (e.g., Drakea, Rosetta, Milk, Tipid, Priyah, etc., strictly limited to entries read/used in Books 3–5) that unlock new crafting capabilities or directly drive Carl's combat/explosive skills,
- **Floor 7 note:** Explicitly verify whether any skill, spell, or Cookbook progression occurred during Floor 7's ~10 minutes, or confirm that zero skill/spell changes were recorded on Floor 7.

### 4. Attribution, Causation & `#323` Notification Classification
- **Attribution:** Explicitly separate `owner` (`carl | donut | katia | other:<name>`), `subject` (the skill, spell, or recipe), and `witness` (e.g., Carl observing Donut cast a new spell or read a spell upgrade does not make Carl its owner).
- **Causation:** Record `triggeredBy` (`class-selection | item | potion | tome | cookbook | quest | achievement | deity | practice | training | upgrade` + exact name) on every claim.
- **Notification Delivery (`#323` 5-Way Rubric):** Classify every skill/spell/Cookbook event using the exact 5-way rubric:
  1. `delivered-hud-notice` (note `kind: skill|progression|system|achievement|quest|reward|floor`, `severity: info|success|warning|critical`, and sourced verbatim notice text or `verbatim_notice_text_unrecorded`),
  2. `viewer-broadcast`,
  3. `personal-message-127`,
  4. `non-carl-recipient` (e.g., Donut-only or Katia-only skill/spell popup), or
  5. `timeline-event-only-unestablished`.

## Evidence and source rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access, do not ask the user to confirm claims against the books, and do not treat primary-text inspection as a prerequisite.

### Reputable online sources to consult
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/` (Books 3–5 recaps and character pages)
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/Carl`, `Princess_Donut`, `Katia_Grim`, `Skills`, `Spells`, `Dungeon_Anarchist%27s_Cookbook`, `Fourth_Floor` through `Seventh_Floor`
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
- **Do not invent exact skill levels, spell mana costs, cooldowns, or durations** when online sources are silent — explicitly record them as unknown.
- **Keep each transition atomic:** Never bundle multiple distinct skills, spells, or Cookbook recipes into a single claim.

## Output

Produce a detailed Markdown report organized clearly by floor (`Floor 4` through `Floor 7`) with:
1. **Executive Summary** (key skill milestones, spell acquisitions/upgrades, and Cookbook crafting progression across Floors 4–7)
2. **Sources Registry** (complete table with `sourceId`, exact title, **exact URL**, `kind`, and `trust`)
3. **Skills Acquisition, Level-Ups & Caps (Floors 4–7)** — organized by floor and owner (`Carl`, `Princess Donut`, `Katia Grim`)
4. **Magic & Spell Progression (Floors 4–7)** — including Spell Inspector metadata (level, mana cost, cooldown, duration, permanent vs. item-granted)
5. **Dungeon Anarchist's Cookbook & Crafting Progression (Floors 4–7)**
6. **Delivery Channel Classification (`#323` 5-Way Rubric)**
7. **Strongly Established Claims**
8. **Unknowns / Evidence Gaps**
9. **Contradictions**

Do not produce YAML or JSON.
