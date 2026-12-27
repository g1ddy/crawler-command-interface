# Stage 1 Research — Equipment Loadout, Pet Gear & Consumable/Ticket Lifecycle (Books 1–5 / Floors 1–7)

## Purpose

Produce an evidence-rich Markdown research report covering **Carl's Equipment Loadout, Pet-Equipped Gear (Mongo), and Floor-Scoped Quest Tickets / Key Consumables** across **Books 1–5 (Floors 1–7)** for **Issue #350**.

**Attached Manifest:** Use the accompanying `equipment-gear-lifecycle-manifest.md` (deterministic Floors 1–3 baseline) so you resolve every authored Floors 1–3 gap (Buckets A, B1, B2) before expanding into open discovery through Floor 7 (Bucket C).

Scope:
- **Book 1** (*Dungeon Crawler Carl*): Floor 1 & Floor 2
- **Book 2** (*Carl's Doomsday Scenario*): Floor 3 (*The Over City*)
- **Book 3** (*The Dungeon Anarchist's Cookbook*): Floor 4 (*The Iron Tangle*)
- **Book 4** (*The Gate of the Feral Gods*): Floor 5 (*The Bubbles*)
- **Book 5** (*The Butcher's Masquerade*): Floor 6 (*The Hunting Grounds*) & Floor 7 (*The Great Race*)

This is canon research, not CCI modeling. Do not produce YAML/JSON, runtime event names, UI layouts, or implementation recommendations.

## Research scope

Investigate across Books 1–5 (Floors 1–7):

### 1. Carl's Equipment & Weapon Loadout Lifecycle (Floors 1–7)
- Resolve every item in **Manifest Bucket B1** on Floors 1–3 (`Enchanted Trollskin Shirt of Pummeling`, `Enchanted Nightgaunt Cloak of Stoutness`, `Silver Ring of +1 CON`, `Enchanted Spiked Kneepads of the Shade Gnoll Riot Forces`, `Silver Ring of +2 CON`, `Enchanted War Gauntlet of the Exalted Grull`, `Enchanted BigBoi Boxers`, `Enchanted Anklet of the Fallen Oak`, `Xistera`), verifying:
  - **When Carl equips it** (exact book/floor/chapter anchor; or explicitly state if he keeps it stored rather than equipped),
  - **Exact equipment slot** (e.g., `UNDERSHIRT`, `CHEST`, `LEGS`, `KNEES`, `FEET`, `ANKLES`, `NECK`, `WRISTS`, `HANDS`, `RING` / finger vs. toe ring, `WEAPON`),
  - **When it is unequipped, replaced, upgraded, or destroyed** (e.g., upgrades via Enchanted patches, Scroll of Upgrade, or replacements on later floors),
  - **Stated stat modifiers, passive effects, grants (spells/skills), and equip requirements**.
- Expand through **Floors 4–7** for all major Carl equipment & weapon acquisitions, equips, upgrades, and replacements (e.g., Enchanted Leather Jacket / patches, Gauntlet upgrades, new rings/toe rings, Anarchist's Cookbook if carried/equipped, Xistera upgrades, armor/footwear changes).
- Document in-universe **slot mechanics** stated in Books 1–5: how many finger rings vs. toe rings a crawler can wear simultaneously, whether weapons occupy dedicated hand slots, whether anklets/toe rings share or separate from `FEET`, and any class/race restrictions (e.g., Carl's barefoot/primal constraints).

### 2. Pet-Equipped Gear & Transfers (Mongo & Other Party Pets, Floors 1–7)
- Resolve **Floor 3 `Enchanted Fang Caps`** (`evt-f3-fang-caps-acquired` & `evt-f3-fang-caps-equipped`):
  - Confirm who originally received them (`Princess Donut` from her upgraded Quest Box, Ch. 13), when she transferred and equipped them onto **Mongo**, whether they remain equipped on Mongo across Floors 3–7, and their stated stats/effects.
- Catalog all additional **pet-equipped gear, armor, collars, barding, or accessories** equipped on **Mongo** (and any other party pet/familiar) across **Floors 1–7**, keeping these three fields strictly separate on every record:
  - **`owner`** (who received/owns the item: `carl | donut | katia | party | other:<name>`),
  - **`inventoryHolder`** (who physically holds it in inventory prior to equipping, or `none (equipped on pet)` once equipped),
  - **`equippedOn`** (`carl | donut | mongo | katia | other:<name>`).

### 3. Floor-Scoped Admission Tickets & Key Quest Consumables (Floors 1–7)
- **Resolve Floor 3 Big Top Tickets (Bucket B2):**
  - Confirm the exact canon chronology of Carl's **Big Top Tickets** in Book 2: acquiring 1 ticket after defeating Terror the Clown (Ch. 4), looting additional tickets from dead clown sentries (Ch. 6), and **consuming/using tickets to enter the circus / Big Top (Ch. 9)**.
  - Explicitly verify: how many tickets were spent to enter, whether Carl kept leftover unused tickets after Ch. 9, and whether unused floor-specific tickets expire/disappear upon descending to Floor 4 or remain in inventory.
- Resolve **Floor 3 `Skill Potion: Acute Ears`** (`evt-f3-acute-ears-potion-acquired`): confirm whether Donut drinks/consumes it immediately in Ch. 13 (or later) to gain the Acute Ears skill.
- Catalog any other notable **floor-scoped passes, tickets, keys, or single-use quest consumables** acquired and consumed across **Floors 1–7** (so inventory state does not retain spent items across floors).

### 4. Attribution, Causation & `#323` Notification Classification
- **Attribution:** Never conflate `owner`, `inventoryHolder`, `equippedOn`, and `witness`. (Hearing about another crawler's weapon or gear does not make Carl its owner.)
- **Causation:** Record `triggeredBy` (`achievement | quest | sponsor | fan-vote | system-rule | loot | shop | craft` + exact name) on every acquired item/gear claim.
- **Notification Delivery (`#323` 5-Way Rubric):** For every equip, upgrade, pet-gear, or ticket/consumable event, classify how Carl learned of it:
  1. `delivered-hud-notice` (note `kind`, `severity`, and verbatim text or `verbatim_notice_text_unrecorded`),
  2. `viewer-broadcast`,
  3. `personal-message-127`,
  4. `non-carl-recipient`, or
  5. `timeline-event-only-unestablished`.

## Evidence and source rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access, do not ask the user to confirm claims against the books, and do not treat primary-text inspection as a prerequisite.

### Reputable online sources to consult
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/book-1/recap/` (and related Book 1–5 recap / character / item pages on `spoilerfreecarl.com`)
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/Carl`, `Princess_Donut`, `Mongo`, `Equipment`, `Items`, `Floor_1` through `Floor_7`, and individual item pages
- **DCC Database:** `https://www.dccdatabase.com/wiki/`
- **Unofficial DCC Index (DCC Fansite):** `https://www.dccfansite.com/book/`
- **Bookworm AI Wiki:** `https://wiki.bookwormai.app/dungeon-crawler-carl/timeline`
- **Parapith Book Summaries:** `https://parapith.weebly.com/book-summaries/`
- **A Book Lover's Digest:** `https://www.abookloversdigest.com/post/dungeon-crawler-carl-book-1` (plus Books 2–5 summaries)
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
- **Do not invent equip chapters, slot names, or stat numbers** when sources are silent — explicitly record them as unknown.
- **Keep acquisition, equipping, upgrading, unequipping, and consumption/destruction as distinct atomic events** with their own chapter anchors.

## Output

Produce a detailed Markdown report organized clearly by floor (`Floor 1` through `Floor 7`) with:
1. **Executive Summary** (resolving the 10 Bucket B1 Floors 1–3 items, Mongo's Fang Caps, Big Top Tickets, and Acute Ears Potion)
2. **Sources Registry** (complete table with `sourceId`, exact title, **exact URL**, `kind`, and `trust`)
3. **Manifest Resolution Table (Floors 1–3 Buckets A, B1, B2)** — keyed by manifest `eventId` / `instanceId`
4. **In-Universe Equipment Slot Mechanics** (rings, toe rings, anklets, weapons, armor, pet gear)
5. **Carl's Equipment & Weapon Lifecycle (Floors 1–7)**
6. **Mongo & Pet-Equipped Gear (Floors 1–7)**
7. **Floor-Scoped Admission Tickets & Key Consumables (Floors 1–7)**
8. **Delivery Channel Classification (`#323` 5-Way Rubric)**
9. **Strongly Established Claims**
10. **Unknowns / Evidence Gaps**
11. **Contradictions**

Do not produce YAML or JSON.
