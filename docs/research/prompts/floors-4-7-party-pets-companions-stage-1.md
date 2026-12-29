# Stage 1 Research — Party, Pets & Companions Lifecycle (Books 3–5 / Floors 4–7)

## Purpose

Produce an evidence-rich Markdown research report covering **Formal Party Roster Changes, Bonded & Unbonded Pets (especially Mongo), and Non-Pet Companions / Manager / Ally Distinctions** across **Books 3–5 (Floors 4–7)** for **Issue #355**.

Scope:
- **Book 3** (*The Dungeon Anarchist's Cookbook*): **Floor 4** (*The Iron Tangle*)
- **Book 4** (*The Gate of the Feral Gods*): **Floor 5** (*The Bubbles*)
- **Book 5** (*The Butcher's Masquerade*): **Floor 6** (*The Hunting Grounds*) & **Floor 7** (*The Great Race*)

**Strict Upper Cap:** Stop at the end of **Floor 7** (Prepotente breaking Floor 7 and crawlers descending to Floor 8). **Do not include Floor 8+ (Book 6+) events, pets, party changes, or spoilers** (e.g., do not leak Book 6+ pets or Floor 8+ Crown of the Sepsis Whore outcomes).

This is canon research, not CCI modeling. Do not produce YAML/JSON, runtime event names, UI layouts, or implementation recommendations.

## Research scope

Investigate across Books 3–5 (Floors 4–7):

### 1. Formal Party Roster Lifecycle (`The Royal Court of Princess Donut`, Floors 4–7)
Document every **formal, system-recognized Party membership change** (joins, departures, leadership changes, party merges/splits, or party-level buffs/restrictions) with exact book/floor/chapter anchors:
- **Katia Grim:** Confirm when Katia formally joins Carl & Donut's party (verify whether she joins at the end of Floor 3 / descent to Floor 4 or on Floor 4 Ch. 1), her stated race/class/role changes across Floors 4–7 (e.g., Doppelganger, Hekla's Crown of the Sepsis Whore pickup on Floor 4/5 and its party-membership/bloodline implications through Floor 7), and whether she ever formally leaves or splits from the party on Floors 4–7.
- **Additional Formal Joins, Leaves & Temporary Merges:** Catalog every other crawler who **formally joins or leaves** Carl & Donut's party (or whose party merges with theirs — e.g., **Prepotente's merged party** for early descent from Floor 6 to Floor 7, **Bautista**, **Imani**, **Chris**, **Louis**, **Firas**, **Elle**, **Hekla**, etc.).
- **Strict Party vs. Ally Boundary:** For major recurring allies who fight alongside Carl & Donut without joining the formal system Party (e.g., **Imani**, **Elle**, **Bautista**, **Chris**, **Louis**, **Firas**, **Tserendolgor**, **Miriam Dom**, **Prepotente** prior to any formal merge, **Juice Box**), explicitly confirm whether they are **formal party members** or **informal allies / guildmates / coalition partners** so the Party roster never conflates allies with formal members.

### 2. Mongo & Bonded/Unbonded Pets Lifecycle (Floors 4–7)
Document every sourced state change for **Mongo** (`Royal Steed`, bonded to Princess Donut) and any other **dungeon pet-class mobs or bonded familiars** across Floors 4–7:
- **Mongo's Progression (Floors 4–7):**
  - Level-ups, size/growth/evolution milestones, and any new pet skills/abilities or title changes (keeping `level` exact when stated, or bounded/unknown when unstated),
  - Deployment / Magical Pet Carrier status changes, major injuries, afflictions, or recovery events,
  - Notable combat/bonding milestones (note: Mongo's **Floor 3–7 equipped gear** like Fang Caps and Location Collar is already covered in the `#350` equipment ledger — only reference gear briefly if it directly alters Mongo's bond/classification/condition).
- **Other Pets, Minions & Familiars (Floors 4–7):**
  - **Tina** (the allosaurus / dinosaur companion on Floor 6): verify her exact book/floor/chapter introduction, owner/controller, and whether canon classifies her as a **bonded pet**, **temporary minion/familiar**, or **NPC companion**.
  - **Other Party/Ally Pets** (e.g., **Prepotente's** status as a sapient crawler vs. pet; **Bautista's** Beanie Babies/summons; **Ferdinand / Gravy Boat** — confirm whether he appears on Floors 4–7 or is absent through Floor 7).
  - Keep **acquisition/hatching**, **hostility changes**, **bonding**, **level/evolution**, and **status/condition changes** as distinct atomic facts.

### 3. Non-Pet Companions, Manager & Guild/Faction Distinctions (Floors 4–7)
Explicitly classify non-pet recurring companions so they are never misfiled as Party members or dungeon Pets:
- **Mordecai (Manager):** Track his **floor-by-floor species/form transformations** across Floors 4, 5, 6, and 7 (via Donut's Former Child Actor Manager Benefit), plus any Manager-rule constraints (e.g., safe-room confinement, timeout/suspension incidents such as the Floor 5/6 Chaco/admin incidents if sourced).
- **Samantha / Psamathe:** Document her Floor 5 awakening (Book 4), her canon status across Floors 5–7 (sentient head / demi-god / item-carried companion — explicitly **not** a dungeon Pet and **not** a formal Party crawler), and key companion transitions through Floor 7.
- **Official Guild Formation (Floor 6):** Distinguish **guild membership** (e.g., *Safehome Yolanda* or other Floor 6 guilds unlocked by the Official Guild System) from **formal Party membership** (`The Royal Court of Princess Donut`).

### 4. Attribution, Causation & `#323` Notification Classification
- **Attribution:** On every claim, explicitly separate `subject` (the crawler, pet, or companion), `bondHolder` or `owner` (when applicable: `carl | donut | katia | party | none | other:<name>`), and `witness`.
- **Causation:** Record `triggeredBy` (`party-invite | party-merge | pet-bond | class-benefit | item | quest | system-rule | combat` + exact name) where applicable.
- **Notification Delivery (`#323` 5-Way Rubric):** Classify every event claim using the exact 5-way rubric:
  1. `delivered-hud-notice` (note `kind: party|pet|progression|system|floor|quest|achievement|reward|skill` — using `system` or `progression` when `party`/`pet` is not a standard HUD notice category, `severity: info|success|warning|critical`, and sourced verbatim notice text or `verbatim_notice_text_unrecorded`),
  2. `viewer-broadcast`,
  3. `personal-message-127`,
  4. `non-carl-recipient` (e.g., Donut-only pet/manager notice), or
  5. `timeline-event-only-unestablished`.

## Evidence and source rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access, do not ask the user to confirm claims against the books, and do not treat primary-text inspection as a prerequisite.

### Reputable online sources to consult
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/` (Books 3–5 recaps and character pages)
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/The_Royal_Court_of_Princess_Donut`, `Katia_Grim`, `Mongo`, `Mordecai`, `Samantha`, `Tina`, `Prepotente`, `Fourth_Floor` through `Seventh_Floor`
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
- **Do not invent exact pet levels, join chapters, or party invites** when online sources are silent — explicitly record them as unknown.
- **Keep each transition atomic:** Never merge a party join, a crown/item pickup, a pet level-up, or a manager form shift into a single claim.

## Output

Produce a detailed Markdown report organized clearly by floor (`Floor 4` through `Floor 7`) with:
1. **Executive Summary** (Party roster timeline, Mongo progression summary, and Companion/Ally boundary matrix across Floors 4–7)
2. **Sources Registry** (complete table with `sourceId`, exact title, **exact URL**, `kind`, and `trust`)
3. **Formal Party Roster Changes (Floors 4–7)** — joins, leaves, merges, and explicit Party-vs.-Ally exclusions
4. **Mongo & Dungeon Pets Lifecycle (Floors 4–7)** — levels, growth/evolution, conditions, deployment, and other pets/familiars (e.g., Tina)
5. **Non-Pet Companions, Manager & Guild Distinctions (Floors 4–7)** — Mordecai's floor forms, Samantha/Psamathe, and Floor 6 Guild vs. Party boundary
6. **Delivery Channel Classification (`#323` 5-Way Rubric)**
7. **Strongly Established Claims**
8. **Unknowns / Evidence Gaps**
9. **Contradictions**

Do not produce YAML or JSON.
