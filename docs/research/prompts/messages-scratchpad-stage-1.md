# Stage 1 Research — Messages, Chats, Scratchpad, and Notification Boundaries (Books 1–3)

## Purpose

Produce an evidence-rich Markdown research report for Issue #127 (“Add Messages and Scratchpad from explicit message semantics”) and to establish the clean delivery boundary required before Issue #323 (“Audit notifications against notices actually delivered to Carl”), covering **Books 1–3 (Floors 1–4)**:
- **Book 1** (*Dungeon Crawler Carl*): Floor 1 & Floor 2
- **Book 2** (*Carl's Doomsday Scenario*): Floor 3 (The Over City)
- **Book 3** (*The Dungeon Anarchist's Cookbook*): Floor 4 (The Iron Tangle)

Note: The merged Floors 1–2 canon readiness ledger (`docs/FLOORS_1_2_CANON_READINESS.md`) previously found no message artifact, sender/recipient relationship, or Scratchpad semantics on Floors 1–2. Re-verify Floors 1–2 carefully (in case chat unlocks or early messages appear), and focus deeply on **Floor 3 (Book 2)** and **Floor 4 (Book 3)** to evaluate the Issue #127 reopen gate.

This is canon research, not CCI modeling. Do not produce YAML/JSON, runtime events, UI behavior, or implementation recommendations.

## Research scope

Investigate across Books 1–3 (Floors 1–4):
- **HUD Chat / Messaging unlock & mechanics:**
  - When and how Carl's messaging / chat interface unlocks or becomes usable (e.g., party chat, private chat, friend list, guild/manager messaging, crawler-to-crawler chat, show-host/admin chat).
  - Exact capabilities and constraints explicitly stated in canon (e.g., range/floor limits, party-only vs. private, audio vs. text, mute/block, read receipts, whether messages persist).
- **Specific sourced message / chat exchanges:**
  - Consequential private messages, party chats, or System-mediated messages involving Carl, Donut, Mordecai, Katia, Odette, Borant/Syndicate admins, or other crawlers.
  - For each instance, capture **sender**, **recipient(s) / intended audience**, **channel** (party chat, private chat, written note, System/admin message), **content summary**, and **book/floor/chapter anchor**.
- **Scratchpad / Notes / Cookbook-adjacent note semantics:**
  - Any explicit HUD **Scratchpad** or note-taking interface Carl uses in Books 1–3, including when it is first mentioned, what Carl writes/stores in it, and who can see it.
  - Keep **the Dungeon Anarchist's Cookbook** (Book 3 / Floor 4 item with its own canon rules) explicitly distinct from a generic HUD Scratchpad unless sources explicitly equate them.
- **Boundary vs. System/HUD Notifications (to unblock Issue #323):**
  - Explicitly classify borderline notices so we never conflate:
    1. **Personal messages / chats** (sender → recipient communication, Issue #127),
    2. **HUD Scratchpad / personal notes** (self-authored notes, Issue #127),
    3. **Dungeon System / AI / Admin HUD notifications delivered to Carl** (achievements, warnings, quest popups, level-ups, explicit System/admin notices, Issue #323), and
    4. **Spoken dialogue or viewer-facing broadcasts** (neither Messages nor HUD Notifications).
- **Explicitly notifiable events (supporting Issue #323):**
  - Where sources explicitly describe Carl receiving a HUD popup, alert, or System/admin notice (for example, on quest completion, level-up, skill/spell unlock, warning, or admin intervention), record the exact evidence of delivery rather than assuming every event of that type produced a notice.

## Evidence and source rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access, do not ask the user to confirm claims against the books, and do not treat primary-text inspection as a prerequisite.

### Reputable online sources to consult
Use credible online Dungeon Crawler Carl reference sites we have used in prior research, such as:
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/book-1/recap/` (and related book recaps / character pages on `spoilerfreecarl.com`)
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/` (character pages, HUD/Interface pages, floor timelines, book summaries)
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
- any uncertainty or qualification.

### Confidence definitions
Keep source trust separate from claim confidence:
- `confirmed`: available online evidence establishes the proposition strongly enough for this workflow (multiple credible, materially independent online sources, or exceptionally strong, specific evidence from one credible source, with no unresolved material conflict). This does not mean the novel was inspected.
- `corroborated`: credible evidence supports the proposition, but is narrower, less specific, less independent, or otherwise not strong enough for `confirmed`.
- `candidate`: plausible but weak, incomplete, indirect, or insufficiently traceable support.
- `disputed`: credible sources materially conflict or significant ambiguity remains unresolved.

Count independent evidence chains, not URLs. Never invent quotations, message text, timestamps, sender/recipient pairs, or HUD features.

## Required safeguards

- **Do not leak Floor 5+ (Book 4+) spoilers** into Books 1–3 findings.
- **Do not relabel Timeline history, generic logs, spoken dialogue, or Dungeon System popups as Messages.**
- **Do not invent Scratchpad usage:** If online sources do not establish a HUD Scratchpad on Floors 1–3 (or Floor 4), state that explicitly as an evidence gap rather than assuming one exists.
- **Keep the Cookbook distinct from Scratchpad:** If Book 3 introduces the *Dungeon Anarchist's Cookbook*, treat it as its own item/artifact unless sources explicitly connect it to a HUD Scratchpad.
- **Preserve sender, recipient, and visibility boundaries:** Always distinguish private 1-to-1 chat, party chat, admin/System notice, and broadcast.
- **Absence of evidence is not evidence of absence:** If a summary skips over chat UI details, record the gap explicitly.

## Research questions

1. On Floors 1–2 (Book 1), is there any newly traceable evidence of HUD chat/messages or Scratchpad, or does the Floors 1–2 deferral still hold?
2. On Floor 3 (Book 2) and Floor 4 (Book 3), when and how do chat/messaging features unlock or appear, and what rules govern them?
3. What specific, consequential chat/message exchanges occur in Books 1–3 (sender, recipient/audience, channel, content summary, chapter anchor)?
4. Is a HUD **Scratchpad** or note-taking interface explicitly established in Books 1–3? If so, where, and how does it differ from physical notes or the *Dungeon Anarchist's Cookbook*?
5. Which System/admin communications in Books 1–3 are explicitly delivered as HUD notifications to Carl (Issue #323) versus personal messages/chats (Issue #127)?
6. Based on the evidence, does **Floor 3** or **Floor 4** satisfy Issue #127's reopen gate (explicit sender/recipient semantics, content/provenance boundaries, point-in-time availability)?
7. Which details remain unknown, ambiguous, or disputed across online sources?

## Output

Produce a detailed Markdown report organized clearly by floor (Floor 1, Floor 2, Floor 3, Floor 4) with:
1. Executive Summary (including explicit Issue #127 Reopen-Gate Verdict per floor)
2. Sources (complete registry with exact URLs, kind, and trust)
3. Chat & Messaging Unlocks and Mechanics (Floors 1–4)
4. Sourced Message & Chat Exchanges (Sender, Recipient, Channel, Summary, Chronology)
5. Scratchpad & Note Semantics (distinct from Cookbook / physical notes)
6. Boundary Classification: Messages (#127) vs. System/HUD Notifications (#323) vs. Spoken Dialogue / Broadcasts
7. Strongly Established Claims
8. Unknowns / Evidence Gaps
9. Contradictions
10. Targeted Verification Queue (optional online follow-ups; never require physical-book access)

Do not produce YAML or JSON.
