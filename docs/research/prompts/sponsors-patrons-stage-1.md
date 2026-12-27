# Stage 1 Research — Fan Box Sponsors, Sponsor Interest, and Patronage (Books 1–5 / Floors 1–7)

## Purpose

Produce an evidence-rich Markdown research report covering **Fan Box Sponsors, Sponsor Interest, Patronage (`Patrons`), and Formal Sponsorship Lifecycles** across **Books 1–5 (Floors 1–7)** to resolve both:
- **Issue #321** (*“Add Favorites and Patrons to the Ratings tab”*) — verifying canon terminology and whether any separate `Patrons` count/slot reading exists on Floors 1–7, and
- **Issue #125** (*“Add Sponsorship only with explicit relationship state”*) — evaluating whether Floors 1–3 remain gated and capturing the full **first sponsorship cycle (Floors 4–6)** plus any **Floor 7** transitions/re-auctions.

Scope:
- **Book 1** (*Dungeon Crawler Carl*): Floor 1 & Floor 2
- **Book 2** (*Carl's Doomsday Scenario*): Floor 3 (*The Over City*)
- **Book 3** (*The Dungeon Anarchist's Cookbook*): Floor 4 (*The Iron Tangle*)
- **Book 4** (*The Gate of the Feral Gods*): Floor 5 (*The Bubbles*)
- **Book 5** (*The Butcher's Masquerade*): Floor 6 (*The Hunting Grounds*) & Floor 7 (*The Great Race*)

Note: Our prior Broadcast & Recaps pass (PR #340 / Issue #322) already captured general recap chronology, `viewers`, `followers`, `favorites`, and `remainingCrawlers`, plus the high-level lead that Floor 2 Ch. 31 defines a 3-slot Patronage cap starting on Floor 4 and that Floor 4 Ch. 11–12 awards formal sponsorships (Valtay, Princess D'nadia, Princess Formidable). **Do not repeat general recap or viewer-count tables** — go deep on **Sponsors, Fan Boxes, Sponsor Interest, Patronage mechanics, and delivery evidence**.

This is canon research, not CCI modeling. Do not produce YAML/JSON, runtime events, UI behavior, or implementation recommendations.

## Research scope

Investigate across Books 1–5 (Floors 1–7):

- **1. Terminology & Mechanics — `Patrons` vs. `Sponsors` vs. `Sponsor Interest`:**
  - Exact in-universe distinction between:
    - **`Patrons` / Patronage slots** (e.g., the 3-slot cap announced on Floor 2 for Floors 4–6; how slot caps/rules change for Floor 7+; whether there is *also* a separate numeric count of unattached audience patrons on the HUD Ratings tab, or whether "Patrons" in Books 1–5 strictly refers to those auctioned slots / entities).
    - **Formal Sponsorship agreements** (named off-world entities purchasing ongoing sponsorship slots, binding obligations, benefits, exclusivity, one-way sponsor messaging, and HUD `Sponsorship` tab unlocks).
    - **Fan Box Sponsors** (one-off off-world sponsors funding individual Legendary/Celestial/Fan Boxes — strictly distinct from an ongoing crawler sponsorship relationship).
    - **`Sponsor Interest`** (ambient signals, bids, rumors, or show talk before any agreement exists).
  - Verify exact unlock timing and rules (when auctions open, when slots lock/unlock, floor limits, fee/bidding mechanics, how a crawler learns about or communicates with a sponsor, and any cycle rollover after Floor 6).

- **2. Fan Box Sponsors & One-Off Gift Boxes (Floors 1–7):**
  - Catalog every sourced **Fan Box** or sponsor-funded box awarded to **Carl, Princess Donut, Katia Grim**, or notable rivals (e.g., Quan Ch, Hekla, Grull, Lucia Mar, Prepotente) when mentioned in Books 1–5 context.
  - For each box, record: recipient, exact box name/tier, **sponsor entity** (or explicitly `sponsor_unidentified` if unnamed), **trigger/reason**, **contents/effect** (if known), **book/floor/chapter anchor**, and whether it created any ongoing obligation (or was purely one-off).

- **3. Formal Sponsorship Lifecycles (Floors 4–7 / Books 3–5; verify Floors 1–3):**
  - Track the full lifecycle for **Carl**, **Princess Donut**, and **Katia Grim** (plus notable rival sponsorships disclosed in Books 1–5 such as Grull or Hekla):
    - **Offer / Auction / Selection** (who bid, competing bidders if known, terms/conditions),
    - **Acceptance / Award / Active State** (exact entity name, slot count used e.g. `1 of 3`, floor/chapter anchor),
    - **Stated Benefits, Effects, & Obligations** (items, buffs, gear, media obligations, restrictions),
    - **One-way or two-way sponsor communication** (e.g., HUD Sponsorship tab notes — cross-reference Issue #127 Messages boundary),
    - **Secret/proxy sponsorships** disclosed in Books 1–5 (who *actually* funded whom vs. public appearance, and when Carl learned the truth),
    - **Changes, renewals, suspensions, or endings** occurring across Floors 4–7 (including what happens as the Floors 4–6 sponsorship window closes and Floor 7 opens).
  - Explicitly verify whether **any** formal sponsorship relationship exists on **Floors 1–3** (or whether Floors 1–3 are strictly pre-sponsorship / `Sponsor Interest` only).

- **4. Notification & Delivery Channel Evidence (Issue #323 Standard):**
  - For every sponsor/patron announcement, Fan Box award, auction result, Sponsorship tab unlock, or sponsor revelation, classify **how Carl learned of it** using the 5-way `#323` rubric:
    1. `delivered-hud-notice` — Explicit System / Dungeon AI / Cascadia / Admin HUD notice delivered to Carl (note `kind` / `severity` and whether verbatim notice text is sourced or `verbatim_text_unrecorded`),
    2. `viewer-broadcast` — Viewer-facing broadcast/recap/announcement (note whether Carl watched/heard it),
    3. `personal-message-127` — One-way sponsor note, private chat, or admin/PR message (Issue #127 Messages semantics),
    4. `non-carl-recipient` — Box/notice delivered exclusively to Donut, Katia, or another crawler without evidence Carl received a HUD notice, or
    5. `timeline-event-only-unestablished` — Story/wiki fact with no explicit evidence of a HUD notification delivered to Carl (narration, off-air rumor, or summary table only).

## Evidence and source rules

Use the best accessible online evidence. **You do not have access to the physical books or full novel text** — do not assume book access, do not ask the user to confirm claims against the books, and do not treat primary-text inspection as a prerequisite.

### Reputable online sources to consult
Use credible online Dungeon Crawler Carl reference sites we have used in prior research, such as:
- **Spoiler-Free Carl:** `https://spoilerfreecarl.com/book-1/recap/` (and related Book 1–5 recap / character pages on `spoilerfreecarl.com`)
- **Dungeon Crawler Carl Fandom Wiki:** `https://dungeon-crawler-carl.fandom.com/wiki/Sponsors` (plus `Patrons`, `Loot_Boxes` / Fan Boxes, `Valtay_Corporation`, `Princess_D'nadia`, `Princess_Formidable`, `Floor_2`, `Floor_3`, `Floor_4`, `Floor_5`, `Floor_6`, `Floor_7`, character pages, book summaries)
- **DCC Database:** `https://www.dccdatabase.com/wiki/`
- **Unofficial DCC Index (DCC Fansite):** `https://www.dccfansite.com/book/`
- **Bookworm AI Wiki:** `https://wiki.bookwormai.app/dungeon-crawler-carl/timeline`
- **Parapith Book Summaries:** `https://parapith.weebly.com/book-summaries/`
- **A Book Lover's Digest:** `https://www.abookloversdigest.com/post/dungeon-crawler-carl-book-1` (plus Books 2–5 summaries)
- **Author / official pages:** `https://mattdinniman.com/`
- **Community discussions (`r/DungeonCrawlerCarl`):** acceptable only as `discussion` / `candidate` context or corroboration, never sole proof when unverified.

For every substantive claim, record:
- the exact source page title and **exact URL** (copied verbatim, never shortened to a homepage or guessed),
- source kind (`wiki`, `fan-compendium`, `editorial`, `discussion`, `official-preview`) and trust (`corroborating` or `candidate`; reserve `primary` strictly for official publisher/author material actually inspected),
- locator where available (`book`, `chapter`, `section`),
- what the source directly states, and
- any uncertainty, bound, or qualification.

### Confidence definitions
Keep source trust separate from claim confidence:
- `confirmed`: available online evidence establishes the proposition strongly enough for this workflow (multiple credible, materially independent online sources, or exceptionally strong, specific evidence from one credible source, with no unresolved material conflict). This does not mean the novel was inspected.
- `corroborated`: credible evidence supports the proposition, but is narrower, less specific, less independent, or otherwise not strong enough for `confirmed`.
- `candidate`: plausible but weak, incomplete, indirect, or insufficiently traceable support.
- `disputed`: credible sources materially conflict or significant ambiguity remains unresolved.

Count independent evidence chains, not URLs. Never invent quotations, sponsor identities, box names, numeric counts, contract terms, or chapter anchors.

## Required safeguards

- **Do not leak Floor 8+ (Book 6+) spoilers** into Books 1–5 findings (no later-floor sponsorships, revocations, or Syndicate reveals from Book 6 onward).
- **Never conflate `Fan Box Sponsor`, `Sponsor Interest`, `Patrons` (audience count / slot cap), and `Formal Sponsorship`:** Keep every claim explicitly tagged with which of the four concepts it represents.
- **Never default unreported `Patrons` counts to `0`:** If sources do not report a numeric audience-patron count (or state the system is inactive on Floors 1–3), state that explicitly.
- **Distinguish public knowledge vs. secret revelations:** If a sponsorship or proxy arrangement (e.g., who actually funded a rival's sponsorship) is only revealed later in Books 3–5, record **when Carl learned it** separately from when it began.
- **Never infer HUD notification delivery from event type:** Apply the 5-way `#323` rubric to every event.

## Research questions

1. In Books 1–5 (Floors 1–7), how do `Patrons` / Patronage slots relate to formal `Sponsorship`? Does any *separate* numeric count of unattached audience patrons exist on the Ratings tab on Floors 1–7, or is `Patrons` strictly the auctioned sponsorship slot mechanism?
2. On **Floors 1–3**, are there **any** explicit Sponsor Interest signals, bids, or Fan Box sponsors for Carl, Donut, Katia, or notable rivals (e.g., Quan Ch)? Confirm whether formal Sponsorship stays absent on Floors 1–3.
3. Catalog every sourced **Fan Box** or sponsor-funded gift box across **Floors 1–7** (recipient, box name/tier, sponsor entity, trigger, contents, floor/chapter anchor).
4. Across **Floors 4–7 (Books 3–5)**, trace the full **Sponsorship lifecycle** for Carl (Valtay and any subsequent changes), Donut (Princess D'nadia and any changes), Katia (Princess Formidable and any changes), and disclosed rival sponsorships (Grull, Hekla, etc.): auction/offer, award date/chapter, slots used, benefits/gear/obligations, one-way sponsor messaging, secret/proxy revelations, and Floors 4–6 → Floor 7 rollover/transitions.
5. For every offer, award, Fan Box, unlock, and revelation, what does the evidence say under the **5-way `#323` delivery rubric** (HUD notice vs. broadcast vs. `#127` message vs. non-Carl vs. unestablished)?
6. Based on the evidence, what is the explicit **Reopen-Gate Verdict** for:
   - **Issue #321** (`Favorites` / `Patrons` in Ratings across Floors 1–7), and
   - **Issue #125** (Sponsorship relationship state across Floors 1–3 vs. Floors 4–7)?
7. Which details remain unknown, ambiguous, or disputed across online sources?

## Output

Produce a detailed Markdown report organized clearly by floor (`Floor 1`, `Floor 2`, `Floor 3`, `Floor 4`, `Floor 5`, `Floor 6`, `Floor 7`) with:
1. **Executive Summary** (including explicit Issue #321 & Issue #125 Reopen-Gate Verdicts per floor)
2. **Sources Registry** (complete table with `sourceId`, exact title, **exact URL**, `kind`, and `trust`)
3. **Terminology & Mechanics: `Patrons` vs. `Sponsors` vs. `Fan Box Sponsors` vs. `Sponsor Interest`**
4. **Fan Box Sponsors & One-Off Gift Boxes (Floors 1–7)**
5. **Sponsor Interest & Pre-Sponsorship Signals (Floors 1–3)**
6. **Formal Sponsorship Lifecycles (Floors 4–7 / Books 3–5 — Carl, Donut, Katia, and Disclosed Rivals)**
7. **HUD Sponsorship Tab & Sponsor Communication Rules** (vs. `#127` Messages)
8. **Delivery Channel Classification (`#323` 5-Way Rubric)**
9. **Strongly Established Claims**
10. **Unknowns / Evidence Gaps**
11. **Contradictions**
12. **Targeted Verification Queue** (optional online follow-ups; never require physical-book access)

Do not produce YAML or JSON.
