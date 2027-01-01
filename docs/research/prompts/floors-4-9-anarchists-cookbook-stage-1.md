# Stage 1 Research — The Dungeon Anarchist's Cookbook Archive, Reveal Order, Authors & Marginalia (Books 3–7 / Floors 4–9)

## Purpose

Produce an evidence-rich Markdown canon research report focused exclusively on **The Dungeon Anarchist's Cookbook (25th Edition)** for **Issue #381** (spun out of **#131**), spanning its introduction on **Floor 4 (Book 3)** through the end of **Floor 9 (Book 7)**.

Scope:
- **Pre-acquisition boundary (Floors 1–3 / Books 1–2):** Confirm the Cookbook is **not yet acquired or accessible** prior to Floor 4 (Book 3, Ch. 7–8).
- **Book 3** (*The Dungeon Anarchist's Cookbook*): **Floor 4** (*The Iron Tangle*) — Prize Carousel selection, *Escape Plan* reveal, initial prior-author readings, and Carl's inaugural 25th Edition entry.
- **Book 4** (*The Gate of the Feral Gods*): **Floor 5** (*The Bubbles*) — Prior-author entries, Coffee Shop Author Kit scratchpad tab shift, and Carl's Loita dedication entry.
- **Book 5** (*The Butcher's Masquerade*): **Floor 6** (*The Hunting Grounds*) & **Floor 7** (*The Great Race* — Book 5 Epilogue) — Prior-author entries, split draft scratchpad mechanics, and Butcher's Masquerade warnings.
- **Book 6** (*The Eye of the Bedlam Bride*): **Floor 8** (*Recreated Earth / Card World*) — Prior-author entries, lore revelations, and Carl's Floor 8 additions.
- **Book 7** (*This Inevitable Ruin*): **Floor 9** (*Faction Wars / Larracos*) — Prior-author entries, cross-author threads, Carl's Floor 9 additions, and **when** Carl learns each prior author's fate or meets surviving former authors (strictly anchored to the chapter Carl learns it).

**Strict Upper Cap:** Stop at the end of **Floor 9 (Book 7)**. Do not include Floor 10+ (Book 8+) spoilers or speculation.

This is canon research, not CCI code authoring. Do not produce YAML/JSON, runtime event names, UI layouts, or implementation recommendations.

---

## Research Scope

### 1. Introduction, Unlock Conditions & Stealth / Interface Rules
Document the exact acquisition and operating rules of the Cookbook:
- **Exact introduction:** Book 3, Ch. 7–8 (*Prize Carousel* selection on Floor 4; *24th → 25th Edition* transition; how the *Escape Plan* skill reveals the hidden text).
- **Visibility & cover-identity rules:** What the book looks like to other crawlers, NPCs, showrunners, and the System AI (blank/mundane volume, non-broadcasted reading, rules against verbally quoting or showing it to others, soulbound / carry-over mechanics).
- **HUD Scratchpad integration:**
  - How the Cookbook appends a **hidden second tab** to Carl's Messaging Menu Scratchpad (allowing Carl to write into the 25th Edition without opening the physical book).
  - Floor 5 (*Book 4*): How the **Coffee Shop Author Kit** adds a synced-paper tab and shifts the hidden Cookbook tab to the **third position**.
  - Floor 6 (*Book 5, Ch. 64*): How Carl learns to **split scratchpad pages / keep drafts** separately from committed 25th Edition entries.
  - Floors 8–9 (*Books 6–7*): Any further scratchpad, drafting, or visibility changes.

### 2. Chronological Reveal Order of Every Prior-Author Entry (Floors 4–9)
Because Carl reads earlier editions **out of edition-number order** as crises arise, list every cited Cookbook entry in **strict chronological order of when Carl reads or references it** across Floors 4–9:
- **Reveal Anchor:** Exact `Floor`, `Book`, and `Chapter` (or `chapter: unstated` if online sources omit the chapter) when Carl reads/cites the entry.
- **Edition & Author:** Exact `edition` number (`1st`–`24th`, or `unstated`) and `author` name (e.g., *Porthus* 2nd, *Tipid* 4th, *Milk* 6th, *Justice Light* 8th, *Rosetta* 9th, *Allister* 13th, *Priestly* 14th, *Sinjin* 15th, *Azin* 17th, *Coolie* 19th, *Forkith* 20th, *Drakea* 22nd, *Everly*, *Volteeg*, *York*, *Dante*, *Ikicha*, *Ossie*, etc. — include only authors verified by inspected sources).
- **Entry Category:** `recipe` | `exploit` | `lore` | `tactical-warning` | `personal-note` | `farewell`.
- **Summary & Verbatim Excerpt:** Concise summary of what the entry teaches or warns, plus any verbatim quote recorded online (or explicitly mark `verbatim_excerpt_unrecorded`).
- **Linked Outcome:** What crafted item, trap, spell, exploit, or tactical decision Carl executes as a result (e.g., *Goblin's Breath*, *Surefire*, *Loita assassination*, *Sheol / Demon / God lore*, *Faction Wars tactics*).

### 3. Cross-Author Replies, Marginalia & Threaded Annotations
*The Dungeon Anarchist's Cookbook* is an annotated living text where later authors **reply to, correct, warn about, or expand upon** earlier authors' entries. For every sourced reply or annotation chain:
- **Parent Entry:** Original `author`, `edition`, and `topic`.
- **Reply / Annotation Author & Edition:** Who replied or annotated in the margins, and in which edition.
- **Reveal Anchor:** Exact `Floor`, `Book`, and `Chapter` when Carl reads that reply/annotation (note if Carl reads the parent entry and reply together or in separate chapters).
- **Relationship:** `replies-to` | `corrects` | `warns-about` | `expands-on` | `dedicates-to`.
- **Content:** What the reply adds, disputes, or warns (and whether Carl later adds a 25th Edition reply of his own).

### 4. Carl's 25th Edition Authored Entries & Drafts
Track every time Carl writes a new entry, note, symbol, or draft into the 25th Edition across Floors 4–9:
- **Floor, Book, Chapter** written.
- **Surface:** `cookbook-25th-edition` (committed entry) vs. `hud-scratchpad-draft` (unsent/working draft).
- **Subject & Content:** What Carl records (e.g., inaugural entry in Book 3 Ch. 34; Loita assassination dedication to Coolie & Bonnie in Book 4 Ch. 18; Butcher's Masquerade warning in Book 5 Ch. 64; Floor 8–9 entries).
- **Cross-references:** Whether Carl explicitly addresses or replies to a previous author in his entry.

### 5. Author Dossier Milestones (Strictly Replay-Gated)
Track **when** Carl learns biographical details about each prior Cookbook author (species, home crawl/season, fate, or Floor 9 survival/reunion) **anchored to the exact Floor/Book/Chapter Carl learns that fact**:
- Never back-project Floor 9 reunions or late-book fate reveals onto Floors 4–6.
- Explicitly note the floor/chapter where each author's name first appears vs. when their fate/status is later revealed.

### 6. Attribution, Causation & `#323` Delivery Classification
- Record `subject`, `owner` (`carl` for Cookbook readings/entries), and `triggeredBy` for every finding.
- Classify every event using the `#323` 5-way rubric:
  1. `delivered-hud-notice`,
  2. `viewer-broadcast`,
  3. `personal-message-127` (use for Carl's HUD Scratchpad / Cookbook notes),
  4. `non-carl-recipient`, or
  5. `timeline-event-only-unestablished`.

---

## Evidence and Source Rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access and do not fabricate quotes, edition numbers, or chapter numbers.

### Reputable Online Sources to Consult
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/` (`The_Dungeon_Anarchist%27s_Cookbook_(Item)`, `Cookbook_Authors`, `Chat`, `Carl`, `Book_3_Chapter_Summaries` through `Book_7_Chapter_Summaries`, individual author pages such as `Rosetta`, `Milk`, `Tipid`, `Justice_Light`, `Porthus`, `Coolie`, `Drakea`, `Volteeg`, `Everly`, `Allister`, `Forkith`, `Priestly`, `Sinjin`, `Azin`)
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/`
- **DCC Database:** `https://www.dccdatabase.com/wiki/`
- **Unofficial DCC Index (DCC Fansite):** `https://www.dccfansite.com/book/`
- **Bookworm AI Wiki:** `https://wiki.bookwormai.app/dungeon-crawler-carl/`
- **SuperSummary / Parapith / A Book Lover's Digest:** book summaries for Books 3–7
- **Community discussions (`r/DungeonCrawlerCarl`):** acceptable only as `discussion` / `candidate` context or corroboration, never sole proof.

For every substantive finding, record:
- exact source page title and **exact URL** (copied verbatim, never shortened or guessed),
- source kind (`wiki`, `fan-compendium`, `editorial`, `discussion`, `official-preview`) and trust (`corroborating` or `candidate`; reserve `primary` for official publisher/author material actually inspected),
- locator where available (`book`, `chapter`, `section`),
- confidence (`confirmed`, `corroborated`, `candidate`, `disputed`).

## Required Safeguards

- **Strict Floor 9 cap:** Do not include Floor 10+ (Book 8+) spoilers.
- **Reveal order ≠ Edition order:** Always anchor every entry to the **Floor + Book + Chapter Carl reads it**, not merely its edition number.
- **Never fabricate edition numbers or quotes:** If an author's edition number, exact chapter, or verbatim quote is unstated online, explicitly mark it `unstated` / `verbatim_excerpt_unrecorded`.
- **Recommended 2-pass split to prevent truncation:** If needed, run in two passes:
  - **Pass A:** Floors 4–6 (Books 3–5, including Floor 7 Epilogue if applicable)
  - **Pass B:** Floors 8–9 (Books 6–7)

## Output

Produce a structured Markdown report with:
1. **Executive Summary** (Cookbook unlock boundary, stealth/scratchpad mechanics, total editions/authors surfaced through Floor 9)
2. **Sources Registry** (table with `sourceId`, exact title, **exact URL**, `kind`, `trust`)
3. **Edition & Author Roster Table** (`Edition #` | `Author` | `First Mentioned (Floor/Book/Ch)` | `Fate/Status First Learned (Floor/Book/Ch)` | `Confidence`)
4. **Floor-by-Floor Chronological Reveal Sections (`Floor 4` – `Floor 9`)**, each with:
   - Unlock / Scratchpad / Rule Changes
   - Prior-Author Entries Read by Carl (in chronological reveal order)
   - Cross-Author Replies & Marginalia Threads
   - Carl's 25th Edition Authored Entries & Drafts
   - Author Dossier Reveals (facts Carl learns on this floor)
5. **Open Gaps & Contradictions** (missing chapter anchors, unstated edition numbers, disputed author attributions)
