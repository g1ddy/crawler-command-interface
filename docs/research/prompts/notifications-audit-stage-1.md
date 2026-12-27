# Stage 1 Research — Notifications Delivery Audit (Issue #323, Floors 1–3 / Books 1–2)

## Purpose

Produce an evidence-rich Markdown audit report for **Issue #323** (*“Audit notifications against notices actually delivered to Carl”*), covering **Floors 1–3 (Books 1–2)**:
- **Book 1** (*Dungeon Crawler Carl*): Floor 1 & Floor 2
- **Book 2** (*Carl's Doomsday Scenario*): Floor 3 (The Over City)

This is a **manifest-anchored canon audit**, not CCI code authoring. Use the companion manifest (`docs/research/prompts/notifications-audit-manifest.md`) to audit every listed `eventId` 1:1 and verify whether the Dungeon System / AI / Admin actually delivered a HUD notification to Carl. Do not produce YAML or JSON in Stage 1.

## Audit Scope (3 Buckets)

1. **Bucket A — Mandatory Audit of All 57 Existing `notificationDelivery` Annotations:**
   - Every event in Bucket A currently renders in Carl's Notifications inbox.
   - Audit **every single `eventId`** in Bucket A. Do not assume an achievement, level-up, box award, or entitlement automatically proved a Carl-visible HUD notification.
2. **Bucket B — Targeted Audit of Unflagged System / Admin / Floor / Quest / Progression Candidates:**
   - Every event in Bucket B is currently **not** flagged as a delivered notification (e.g., Cascadia announcements, AI system patches, floor collapses, Floor 3 quests, class selection, spells/skills, party/pet milestones).
   - Audit each `eventId` in Bucket B to determine whether online sources explicitly establish that Carl received a System/AI/Admin/HUD notice.
3. **Bucket C — Open Discovery (Missing Carl-Visible System / Admin Notices):**
   - Identify any major explicit System, Dungeon AI, Cascadia, or Admin HUD notices delivered to Carl on Floors 1–3 that are **not** yet present in Bucket A or Bucket B.
   - Strictly exclude personal/party/admin chat messages already governed by Issue #127 (Messages) and viewer-only broadcasts/recaps.

## Mandatory 5-Way Delivery Classification

Assign **every** audited `eventId` (and every Bucket C discovery) **exactly one** disposition:

1. **`delivered-hud-notice`** — Online evidence explicitly establishes that the Dungeon System, Dungeon AI, or Admin delivered a HUD/System notice to Carl (e.g., direct AI achievement/box announcement read/heard by Carl, explicit System/Cascadia floor-wide notice delivered to crawlers including Carl, explicit HUD quest/class/warning popup shown to Carl).
   - When assigning `delivered-hud-notice`, also specify:
     - **`kind`:** one of `achievement`, `progression`, `skill`, `quest`, `reward`, `system`, `floor`
     - **`severity`:** one of `info`, `success`, `warning`, `critical`
     - **Sourced `title` / `message`:** exact quoted notice text *only if directly attested* by the cited online source; otherwise explicitly write `verbatim_text_unrecorded`.
2. **`viewer-broadcast`** — A broadcast, recap, or syndicate announcement addressed to viewers/audience (not a personal HUD notice delivered to Carl).
3. **`personal-message-127`** — A chat message, private crawler message, or 1:1 admin message (e.g., Zev, Mukta, Brandon, Party Chat) that belongs to Issue #127 Messages semantics and must **not** be duplicated in Notifications.
4. **`non-carl-recipient`** — An achievement, skill, spell, or notice granted exclusively to Princess Donut or another crawler without explicit evidence that Carl received a HUD notification for it.
5. **`timeline-event-only-unestablished`** — A valid underlying story, achievement, level, reward, or inventory fact whose HUD notification delivery to Carl is **not** explicitly established by available online evidence. (Missing delivery evidence means *not established*, not *definitely did not happen* — the underlying event stays in Timeline without `notificationDelivery`.)

## Evidence and Source Rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access, do not ask the user to confirm claims against the books, and do not treat primary-text inspection as a prerequisite.

### Reputable Online Sources to Consult
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/book-1/recap/` (and related book recaps / character pages on `spoilerfreecarl.com`)
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/` (Achievements, Floor 1/2/3 timelines, Book 1/2 Chapter Summaries, Quests, Cascadia, System AI)
- **DCC Database:** `https://www.dccdatabase.com/wiki/`
- **Unofficial DCC Index (DCC Fansite):** `https://www.dccfansite.com/book/`
- **Bookworm AI Wiki:** `https://wiki.bookwormai.app/dungeon-crawler-carl/timeline`
- **Parapith Book Summaries:** `https://parapith.weebly.com/book-summaries/`
- **A Book Lover's Digest:** `https://www.abookloversdigest.com/post/dungeon-crawler-carl-book-1` (and Book 2)
- **Author / official pages:** `https://mattdinniman.com/`
- **Community discussions (`r/DungeonCrawlerCarl`):** acceptable only as `discussion` / `candidate` context or corroboration, never sole proof when unverified.

For every substantive verdict, record:
- the exact source page title and **exact URL** (copied verbatim, never shortened to a homepage or guessed),
- source kind (`wiki`, `fan-compendium`, `editorial`, `discussion`, `official-preview`) and trust (`corroborating` or `candidate`; reserve `primary` strictly for official publisher/author material actually inspected),
- locator where available (`book`, `chapter`, `section`),
- what the source directly states about **delivery to Carl** (not just that the event occurred), and
- any uncertainty or qualification.

### Confidence Definitions
Keep source trust separate from claim confidence:
- `confirmed`: available online evidence establishes the delivery verdict strongly enough for this workflow (multiple credible, materially independent online sources, or exceptionally strong, specific evidence from one credible source, with no unresolved material conflict).
- `corroborated`: credible evidence supports the verdict, but is narrower, less specific, less independent, or otherwise not strong enough for `confirmed`.
- `candidate`: plausible but weak, incomplete, indirect, or insufficiently traceable support.
- `disputed`: credible sources materially conflict or significant ambiguity remains unresolved.

## Required Safeguards

- **Never infer HUD delivery from event type:** A wiki achievement table, character stat summary, inventory listing, or level milestone alone does **not** prove Carl saw a HUD popup unless the source explicitly describes the AI/System announcement, popup text, or notice delivery to Carl.
- **Keep achievement notice and reward/box notice distinct:** Proving Carl received an achievement popup does not automatically prove a separate box-acquisition event (`ItemAcquired`) had its own distinct notification (and vice versa). Flag duplicate/redundant delivery annotations clearly.
- **Check recipient carefully:** Several Floor 1–3 achievements and spells belong to Princess Donut or the Party. Verify whether Carl received the notice or whether it is `non-carl-recipient`.
- **Keep `#127` Messages separate from `#323` Notifications:** Do not classify Party Chat, Brandon's messages, Zev's PR chat, or Mukta's ephemeral admin chat as System/HUD notifications.
- **Do not leak Book 3+ (Floor 4+) spoilers** into Floors 1–3 verdicts.
- **Never invent verbatim AI/System notice text** — only quote text that actually appears in a cited online source.

## Output Format

Produce a detailed, structured Markdown audit report organized cleanly by floor (`Floor 1`, `Floor 2`, `Floor 3`) with:
1. **Executive Summary** (counts by floor & disposition: retained, removed, corrected, newly added from Bucket B, newly discovered in Bucket C)
2. **Sources Registry** (complete table of every cited source with `sourceId`, exact title, **exact URL**, `kind`, and `trust`)
3. **Floor 1 Audit Table** (every Bucket A + Bucket B `eventId` with: `eventId`, `Disposition`, `Recommended Action` (`retain | remove | correct | add_delivery | omit`), `kind / severity`, `Confidence`, `Sourced Title/Message or verbatim_text_unrecorded`, and `Delivery Evidence & Source IDs`)
4. **Floor 2 Audit Table** (same columns)
5. **Floor 3 Audit Table** (same columns)
6. **Bucket C — Missing Carl-Visible System / Admin Notices** (Floors 1–3 discoveries not yet in `events.json`, with floor/chapter anchor, `kind / severity`, confidence, and verbatim source URLs)
7. **Category Rollup** (summary across `achievement`, `progression`, `reward`, `quest`, `skill`, `system`, `floor`)
8. **Unknowns / Evidence Gaps**
9. **Contradictions** (if any sources disagree on whether a notice was delivered to Carl)

Do not produce YAML or JSON.
