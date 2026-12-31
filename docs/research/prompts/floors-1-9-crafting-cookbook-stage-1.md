# Stage 1 Research — Crafting Workstations, Recipes & Crawler-Specific Extensions (Books 1–7 / Floors 1–9)

## Purpose

Produce an evidence-rich Markdown canon research report covering **Crafting Workstations, Tools, Recipes, Crafted Items (#128)** and **Crawler-Specific Interfaces / Extensions (#131 — The Dungeon Anarchist's Cookbook, Personal Space, Guild Space, System Marketplace, and Dungeon Book of the Floor Club)** across **Books 1–7 (Floors 1–9)**.

Scope:
- **Book 1** (*Dungeon Crawler Carl*): **Floor 1** (*Tutorial / Dungeon Entrance*) & **Floor 2** (*The Second Floor*)
- **Book 2** (*Carl's Doomsday Scenario*): **Floor 3** (*The Over City*)
- **Book 3** (*The Dungeon Anarchist's Cookbook*): **Floor 4** (*The Iron Tangle*)
- **Book 4** (*The Gate of the Feral Gods*): **Floor 5** (*The Bubbles*)
- **Book 5** (*The Butcher's Masquerade*): **Floor 6** (*The Hunting Grounds*) & **Floor 7** (*The Great Race* — Book 5 Epilogue)
- **Book 6** (*The Eye of the Bedlam Bride*): **Floor 8** (*Recreated Earth / Card World*)
- **Book 7** (*This Inevitable Ruin*): **Floor 9** (*Faction Wars / Larracos*)

**Strict Upper Cap:** Stop at the end of **Floor 9 (Book 7)**. Do not include Floor 10+ (Book 8+) spoilers or speculation.

This is canon research, not CCI code authoring. Do not produce YAML/JSON, runtime event names, UI layouts, or implementation recommendations.

---

## Research Scope

### 1. Crafting Workstations, Tables, Rooms & Upgrades (#128)
Track the full lifecycle of every crafting workstation, table, tool, and studio across Floors 1–9:
- **Pre-Personal-Space tools & tables (Floors 1–3):**
  - Workbench tools acquired before a Personal Space exists (e.g., *Goo-Inator 3000* from Floor 1 Silver Mechanic's Box, *Gorgon Marital Aid* from Floor 2 Silver Mechanic's Box, *Sapper's Table* + 10 Proximity Triggers from Floor 2 Gold Sapper's Box Ch. 41).
  - Explicitly note when Carl **owns** a table in inventory vs. when he can **place and operate** it.
- **Personal Space Crafting Studio & Table Placement (Floor 4+):**
  - Floor 4 (*Book 3, Ch. 2–4*): Cuck Aquaman box coupons (Tier-1 crafting tables, table upgrades, environmental upgrades), merging the Level-5 *Royal Palace of Princess Donut*, placing crafting tables, and unlocking the *Martha Stewart* achievement.
  - Complete inventory of every crafting table in the Royal Court's studio (and later guild/shared spaces) across Floors 4–9: *Sapper's Table*, *Alchemist's Table*, *Enchanting Table*, *Jeweler's / Tinkerer's / Scroll / Potion / Card* or other named tables.
  - Table **levels, tier upgrades, skill synergies, and workshop unlocks** (e.g., Floor 6 *Agent Provocateur* subclass granting +1 Sapper's Table skill → Level 5 Sapper's Table & *Advanced Bomb Maker's Workshop*; Floor 6 CrawlCon Tier-Four Training Room virtual crafting tables; Floor 8–9 upgrades).
  - Who can operate each table (Carl, Mordecai, Donut, Katia, Elle, Imani, guild members, hired NPCs).

### 2. Crafted Items, Recipes & Input/Action/Output Chains (#128)
For every notable crafted item, explosive, trap, potion, scroll, or modified device across Floors 1–9 (starting with Carl's *Jug O' Boom* on Floor 1/2 through Floor 9 Faction Wars ordnance):
- **Item / Device Name** and **Floor + Book + Chapter** crafted.
- **Workstation / Table & Tools used** (or field-crafted without a table, e.g., Jug O' Boom).
- **Inputs / Materials** (exact ingredients, base items, soul crystals, goblin/mob parts, spells, triggers, or `inputs_unstated`).
- **Recipe Source** (standard skill/table recipe, Mordecai instruction, *Anarchist's Cookbook* entry + author/edition, or improvised).
- **Output & Effect** (quantity, blast/status effect, special rules such as *Surefire* guided status or *Summoning Traps*).
- **Notable deployments / consumption** (where the crafted item is used, if sourced).

### 3. Crawler-Specific Extensions & Diegetic Interfaces (#131)
Research every distinct crawler-specific interface or unlockable extension to verify whether it has a named unlock, persistent state, and meaningful diegetic interaction:
- **The Dungeon Anarchist's Cookbook (25th Edition):**
  - Exact acquisition & unlock conditions (Book 3 Ch. 7 Prize Carousel; hidden/invisible to AI observers/other crawlers unless meeting rules; soulbound/carry-over mechanics).
  - Every cited **previous author / edition** referenced across Floors 4–9 (e.g., Coolie's 19th Edition, Milk, Drakea, Tipid, Rosetta, Volteeg, Justice Light, Everly, Porthus, York, etc.) and what specific recipe, trap, lore, or exploit Carl learns from each entry, anchored by Floor + Book + Chapter.
  - Carl's own written entries / additions to the 25th Edition.
- **Personal Space / Royal Palace / Guild Space & System Marketplace:**
  - Floor 4: Personal Space unlock, room layout/upgrades, Mordecai's Manager room, crafting studio, access permissions.
  - Floor 5: Personal Space NPC hire menu (e.g., hiring Samantha as Royal Palace Trainer).
  - Floor 6: Official Guild System (*Safehome Yolanda*), Tier-2 Personal Spaces, and **System Marketplace** (buying/selling rules, auction mechanics, notable purchases).
  - Floors 8–9: Any Personal Space / Guild Space / Marketplace / War-room interface changes (e.g., Faction Wars guild headquarters, safe-room rules, war chest / supply interfaces).
- **Other Crawler-Specific Interfaces (verify & classify):**
  - *Dungeon Book of the Floor Club* (Donut's floor-by-floor spell tomes — confirm whether it is a distinct interface or purely a recurring item/spell grant).
  - Floor 8 **Card / Deck Interface** (*Eye of the Bedlam Bride* — Deckmaster / Totem / Card combat deck UI, card slots, deck rules, Carl/Donut/party decks).
  - Floor 9 **Faction Wars / Warlord / Army Command Interface** (*This Inevitable Ruin* — Princess Posse army/faction management, warlord status, tactical HUD extensions if any).

### 4. Attribution, Causation & `#323` Delivery Classification
- Record `subject`, `owner` (`carl | donut | katia | mordecai | party | guild:<name> | all-crawlers | other:<name>`), and `triggeredBy` for every finding.
- Classify every event using the `#323` 5-way rubric:
  1. `delivered-hud-notice` (include `kind`, `severity`, and verbatim text or `verbatim_notice_text_unrecorded`),
  2. `viewer-broadcast`,
  3. `personal-message-127`,
  4. `non-carl-recipient`, or
  5. `timeline-event-only-unestablished`.

---

## Evidence and Source Rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access and do not fabricate quotes or chapter numbers.

### Reputable Online Sources to Consult
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/` (`Sapper%27s_Table`, `The_Dungeon_Anarchist%27s_Cookbook_(Item)`, `Personal_Space`, `Crafting`, `Carl`, `Princess_Donut`, `Mordecai`, `Book_1_Chapter_Summaries` through `Book_7_Chapter_Summaries`, `First_Floor` through `Ninth_Floor`)
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/`
- **DCC Database:** `https://www.dccdatabase.com/wiki/`
- **Unofficial DCC Index (DCC Fansite):** `https://www.dccfansite.com/book/`
- **Bookworm AI Wiki:** `https://wiki.bookwormai.app/dungeon-crawler-carl/`
- **Parapith / A Book Lover's Digest:** book summaries for Books 1–7
- **Community discussions (`r/DungeonCrawlerCarl`):** acceptable only as `discussion` / `candidate` context or corroboration, never sole proof.

For every substantive finding, record:
- exact source page title and **exact URL** (copied verbatim, never shortened or guessed),
- source kind (`wiki`, `fan-compendium`, `editorial`, `discussion`, `official-preview`) and trust (`corroborating` or `candidate`; reserve `primary` for official publisher/author material actually inspected),
- locator where available (`book`, `chapter`, `section`),
- confidence (`confirmed`, `corroborated`, `candidate`, `disputed`).

## Required Safeguards

- **Strict Floor 9 cap:** Do not include Floor 10+ (Book 8+) spoilers.
- **Never guess chapter numbers or recipes:** If exact ingredients, table levels, or chapter numbers are unstated online, explicitly mark them `unstated`.
- **Distinguish one-off crafting from persistent workstation capability:** Clearly mark the exact boundary where Carl transitions from holding unplaced tools (Floors 1–3) to operating a placed Crafting Studio (Floor 4 Ch. 2–4).
- **Recommended 3-pass split to prevent truncation:** Because Floors 1–9 spans 7 books, run this prompt in **three passes** if needed:
  - **Pass A:** Floors 1–4 (Books 1–3)
  - **Pass B:** Floors 5–7 (Books 4–5)
  - **Pass C:** Floors 8–9 (Books 6–7)

## Output

Produce a structured Markdown report organized by floor (`Floor 1` through `Floor 9`) with:
1. **Executive Summary** (unlock boundaries for Crafting Workstation, Anarchist's Cookbook, Personal/Guild Space, Floor 8 Deck UI, Floor 9 Faction Command)
2. **Sources Registry** (table with `sourceId`, exact title, **exact URL**, `kind`, `trust`)
3. **Floor-by-Floor Sections (`Floor 1` – `Floor 9`)**, each with:
   - Workstations, Tables, Tools & Upgrades
   - Crafted Items & Recipe Chains (inputs → table/recipe → output)
   - Anarchist's Cookbook Entries & Editions Cited
   - Other Crawler-Specific Extensions (Personal Space, Marketplace, Deck UI, Faction Command)
4. **Open Gaps & Contradictions** (missing chapter anchors, unstated ingredients, conflicting wiki claims)
