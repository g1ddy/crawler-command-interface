# Issue #323 Notifications Audit Manifest (Floors 1–3)

Generated deterministically from `data/raw/floors/floor-{1,2,3}/{events,sources}.json` via `node scripts/generate-notification-audit-manifest.mjs`.
Attach or paste this manifest alongside `docs/research/prompts/notifications-audit-stage-1.md` so the external research agent can audit every `eventId` 1:1 without rediscovering chronology.

## Coverage Summary

| Floor | Total Authored Events | Bucket A (Existing `delivered: true`) | Bucket B (Unflagged Candidates) |
| :--- | ---: | ---: | ---: |
| Floor 1 | 82 | 42 | 16 |
| Floor 2 | 51 | 12 | 17 |
| Floor 3 | 74 | 3 | 20 |
| **Total** | **207** | **57** | **53** |

---

## Bucket A — Mandatory Audit of Existing `notificationDelivery` Annotations

Every row below currently renders in Carl's Notifications inbox. Verify against available online evidence whether a System/HUD notice was actually delivered to Carl (and whether the `kind`, `severity`, and recipient are accurate), or whether delivery is unestablished / belongs to another domain.

### Floor 1 — Existing `notificationDelivery` (42 events)

| `eventId` | Ch. | Event Type | Recipient | Current Delivery | Summary | Cited Sources |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `evt-f1-achievement-crazy-cat-lady` | Ch. 2 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Crazy Cat Lady. | [src-wiki-first-floor](https://dungeon-crawler-carl.fandom.com/wiki/First_Floor) (corroborated) |
| `evt-f1-achievement-trailblazing-crazy-cat-lady` | Ch. 2 | `AchievementUnlocked` | unspecified | `achievement / success` | Donut unlocks Trailblazing Crazy Cat Lady. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-early-adopter` | Ch. 2 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Early Adopter. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-award-early-adopter-box` | Ch. 2 | `ItemAcquired` | carl / party | `reward / success` | The Dungeon System awards Carl a Silver Adventurer Box for Early Adopter. | [src-book-1](https://www.mattdinniman.com/) (confirmed) |
| `evt-f1-empty-pockets` | Ch. 2 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Empty Pockets. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-award-empty-pockets-box` | Ch. 2 | `ItemAcquired` | carl / party | `reward / success` | The Dungeon System awards Carl a Bronze Adventurer Box for Empty Pockets. | [src-book-1](https://www.mattdinniman.com/) (confirmed) |
| `evt-f1-no-pants` | Ch. 2 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Why Aren't You Wearing Pants?. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-award-no-pants-box` | Ch. 2 | `ItemAcquired` | carl / party | `reward / success` | The Dungeon System awards Carl a Gold Apparel Box for Why Aren't You Wearing Pants?. | [src-book-1](https://www.mattdinniman.com/) (confirmed) |
| `evt-f1-unarmed-combat` | Ch. 2 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Unarmed Combat. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-award-unarmed-combat-box` | Ch. 2 | `ItemAcquired` | carl / party | `reward / success` | The Dungeon System awards Carl a Bronze Weapon Box for Unarmed Combat. | [src-book-1](https://www.mattdinniman.com/) (confirmed) |
| `evt-f1-achievement-loner` | Ch. 2 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Loner. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-fall-into-obvious-trap` | Ch. 2 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Fall into an Obvious Trap. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-read-official-dungeon-sign` | Ch. 5 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks You've Discovered and Read an Official Dungeon Sign. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-inflicted-damage-on-mob` | Ch. 5 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks You've Inflicted Damage on a Mob. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-killed-a-mob` | Ch. 5 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks You've Killed a Mob!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-armed-mob-bare-hands` | Ch. 5 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks You've Killed an Armed Mob with Your Bare Fucking Hands!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-higher-level-mob` | Ch. 5 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks You've Killed a Mob a Higher Level Than Yourself!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-entered-a-guildhall` | Ch. 5 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks You've Entered a Guildhall!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-podophilia` | Ch. 5 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Podophilia!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-boom` | Ch. 5 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Boom!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-level-up-baby` | Ch. 5 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Level-Up, Baby!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-level-2` | — | `LevelChanged` | carl / party | `progression / success` | Carl reaches Level 2. | [src-dcc-database-carl](https://www.dccdatabase.com/wiki/carl/) (corroborated) |
| `evt-f1-goblin-pass` | Ch. 5 | `PermanentEntitlementGranted` | carl / party | `reward / success` | Carl receives the Goblin Pass Tattoo. | [src-wiki-carl-floor-1](https://dungeon-crawler-carl.fandom.com/wiki/Carl/Floor_1) (corroborated) |
| `evt-f1-achievement-loot` | Ch. 6 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Loot!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-first-magic-gear` | Ch. 6 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Oooh, Magic!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-boss-babe` | Ch. 11 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Boss Babe. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-level-3` | — | `LevelChanged` | carl / party | `progression / success` | Carl reaches Level 3. | [src-dcc-database-carl](https://www.dccdatabase.com/wiki/carl/) (corroborated) |
| `evt-f1-level-5` | — | `LevelChanged` | carl / party | `progression / success` | Carl reaches Level 5. | [src-dcc-database-carl](https://www.dccdatabase.com/wiki/carl/) (corroborated) |
| `evt-f1-level-7` | — | `LevelChanged` | carl / party | `progression / success` | Carl reaches Level 7. | [src-dcc-database-carl](https://www.dccdatabase.com/wiki/carl/) (corroborated) |
| `evt-f1-level-8` | — | `LevelChanged` | carl / party | `progression / success` | Carl reaches Level 8. | [src-dcc-database-carl](https://www.dccdatabase.com/wiki/carl/) (corroborated) |
| `evt-f1-achievement-you-monster` | Ch. 19 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks You Monster!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-war-criminal` | Ch. 19 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks War Criminal. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-desperado-pass` | Ch. 19 | `PermanentEntitlementGranted` | carl / party | `reward / success` | Carl receives the Desperado Pass Tattoo. | [src-wiki-carl-floor-1](https://dungeon-crawler-carl.fandom.com/wiki/Carl/Floor_1) (corroborated) |
| `evt-f1-level-9` | — | `LevelChanged` | carl / party | `progression / success` | Carl reaches Level 9. | [src-dcc-database-carl](https://www.dccdatabase.com/wiki/carl/) (corroborated) |
| `evt-f1-level-10` | — | `LevelChanged` | carl / party | `progression / success` | Carl reaches Level 10. | [src-dcc-database-carl](https://www.dccdatabase.com/wiki/carl/) (corroborated) |
| `evt-f1-achievement-bitchmeat` | — | `AchievementUnlocked` | unspecified | `achievement / success` | A crawler unlocks Bitchmeat. | [src-wiki-first-floor](https://dungeon-crawler-carl.fandom.com/wiki/First_Floor) (corroborated) |
| `evt-f1-achievement-two-chicks-same-time` | Ch. 25 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Two Chicks at the Same Time. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-borough-boss` | Ch. 30 | `AchievementUnlocked` | unspecified | `achievement / success` | The party unlocks Borough Boss!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-bully-and-a-thief` | Ch. 30 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Bully and a Thief!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-battlefield-construction` | Ch. 30 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Battlefield Construction!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-little-piggy-went-to-market` | Ch. 30 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks This Little Piggy Went to Market!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-achievement-found-stairs` | Ch. 30 | `AchievementUnlocked` | unspecified | `achievement / success` | The party unlocks You Found Stairs!. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |

### Floor 2 — Existing `notificationDelivery` (12 events)

| `eventId` | Ch. | Event Type | Recipient | Current Delivery | Summary | Cited Sources |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `evt-f2-level-11` | — | `LevelChanged` | carl / party | `progression / success` | Carl reaches Level 11. | [src-dcc-database-carl](https://www.dccdatabase.com/wiki/carl/) (corroborated) |
| `evt-f2-achievement-dungeonpreneur` | Ch. 35 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Dungeonpreneur. | [src-wiki-floor-2-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_2_Achievements) (corroborated) |
| `evt-f2-dungeonpreneur-royalty` | Ch. 33 | `PermanentEntitlementGranted` | carl / party | `reward / success` | Dungeonpreneur grants Carl a royalty entitlement for kills made with his invention. | [src-book-1](https://www.mattdinniman.com/) (confirmed) |
| `evt-f2-achievement-what-goes-up` | Ch. 39 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks What Goes Up.... | [src-wiki-floor-2-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_2_Achievements) (corroborated) |
| `evt-f2-achievement-like-a-moth-to-the-flame` | Ch. 39 | `AchievementUnlocked` | unspecified | `achievement / success` | The party unlocks Like a Moth to the Flame. | [src-wiki-floor-2-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_2_Achievements) (corroborated) |
| `evt-f2-achievement-grease-monkey` | Ch. 41 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Grease Monkey!. | [src-wiki-floor-2-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_2_Achievements) (corroborated) |
| `evt-f2-achievement-you-call-that-a-trap` | Ch. 41 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks You Call That a Trap?. | [src-wiki-floor-2-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_2_Achievements) (corroborated) |
| `evt-f2-level-12` | — | `LevelChanged` | carl / party | `progression / success` | Carl reaches Level 12. | [src-dcc-database-carl](https://www.dccdatabase.com/wiki/carl/) (corroborated) |
| `evt-f2-achievement-ceramic-dalmatian-pat` | Ch. 46 | `AchievementUnlocked` | unspecified | `achievement / success` | The party unlocks I'll Take the Ceramic Dalmatian, Pat!. | [src-wiki-floor-2-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_2_Achievements) (corroborated) |
| `evt-f2-achievement-menagerie` | Ch. 46 | `AchievementUnlocked` | unspecified | `achievement / success` | Donut unlocks Menagerie!. | [src-wiki-floor-2-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_2_Achievements) (corroborated) |
| `evt-f2-achievement-peta-enthusiast` | Ch. 47 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks PETA Enthusiast!. | [src-wiki-floor-2-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_2_Achievements) (corroborated) |
| `evt-f2-level-13` | Ch. 47 | `LevelChanged` | carl / party | `progression / success` | Carl reaches Level 13 before leaving the Second Floor. | [src-wiki-carl-floor-2](https://dungeon-crawler-carl.fandom.com/wiki/Carl/Floor_2) (corroborated) |

### Floor 3 — Existing `notificationDelivery` (3 events)

| `eventId` | Ch. | Event Type | Recipient | Current Delivery | Summary | Cited Sources |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `evt-f3-achievement-one-quadrillion-views` | Ch. 17 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl and Donut reach the one quadrillion views broadcast milestone. | [src-sparknotes-ch-56f65e74](https://www.sparknotesai.com/books/23895db7-1ea2-448f-95ca-b9d798e812cd/chapters/56f65e74-24ff-4419-a1f8-07ddfa91c991) (corroborated) |
| `evt-f3-achievement-ultimate-extreme-power` | Ch. 22 | `AchievementUnlocked` | unspecified | `achievement / success` | Carl unlocks Ultimate Extreme Power! after inheriting the town Magistrate title. | [src-book-2](https://mattdinniman.com/books/carls-doomsday-scenario/) (confirmed) |
| `evt-f3-achievement-bandit` | Ch. 26 | `AchievementUnlocked` | unspecified | `achievement / success` | The crawlers who survived Fools Who Broke the Glass are awarded the Bandit Achievement. | [src-book-2](https://mattdinniman.com/books/carls-doomsday-scenario/) (confirmed) |

---

## Bucket B — Targeted Audit of Unflagged Candidate Events

Every row below is currently **not** marked as a delivered notification. Verify whether online evidence explicitly establishes that Carl received a System/AI/Admin/Floor/Quest/Progression HUD notice for it.

### Floor 1 — Unflagged Candidates (16 events)

| `eventId` | Ch. | Event Type / Kind | Recipient | Summary | Cited Sources |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `evt-f1-countdown-start` | — | `NarrativeEvent:other` | carl / party | The First Floor opens and its five-day collapse countdown is displayed. | [src-dcc-database-floor-1](https://www.dccdatabase.com/wiki/First_Floor/) (corroborated) |
| `evt-f1-party-royal-court-formed` | Ch. 2 | `PartyFormed` | carl / party | After Donut becomes a crawler, she forms the two-member Royal Court of Princess Donut with Carl. | [src-book-1](https://www.mattdinniman.com/) (confirmed); [src-booklovers-book-1](https://www.abookloversdigest.com/post/dungeon-crawler-carl-book-1) (corroborated) |
| `evt-f1-tutorial-start` | — | `NarrativeEvent:other` | carl / party | Carl and Donut begin the First Floor tutorial. | [src-dcc-database-floor-1](https://www.dccdatabase.com/wiki/First_Floor/) (corroborated) |
| `evt-f1-cascadia-announcement` | — | `NarrativeEvent:other` | carl / party | Cascadia closes the surface stairwells; just under 13 million entered and fewer than 10 million remain. | [src-dcc-database-floor-1](https://www.dccdatabase.com/wiki/First_Floor/) (corroborated); [src-wiki-first-floor](https://dungeon-crawler-carl.fandom.com/wiki/First_Floor) (corroborated) |
| `evt-f1-tutorial-complete` | — | `NarrativeEvent:other` | carl / party | Carl and Donut complete the First Floor tutorial. | [src-dcc-database-floor-1](https://www.dccdatabase.com/wiki/First_Floor/) (corroborated) |
| `evt-f1-basic-healing-spell` | Ch. 6 | `SpellGranted` | carl | Carl receives the basic healing spell in the Magic menu tutorial. | [src-book-1](https://www.mattdinniman.com/) (confirmed) |
| `evt-f1-crawlers-4322395` | — | `NarrativeEvent:other` | carl / party | The system reports 4,322,395 crawlers remaining on the First Floor. | [src-dcc-database-floor-1](https://www.dccdatabase.com/wiki/First_Floor/) (corroborated) |
| `evt-f1-crawlers-4148111` | — | `NarrativeEvent:other` | carl / party | The system reports 4,148,111 crawlers remaining on the First Floor. | [src-dcc-database-floor-1](https://www.dccdatabase.com/wiki/First_Floor/) (corroborated) |
| `evt-f1-floor-2-stairs` | — | `NarrativeEvent:rule-changed` | carl / party | A Cascadia patch populates the Floor 2 stairs, announces the descent head-start rule, reports 15 Borough Bosses and more than 1,500 Neighborhood Bosses killed, and changes Fire Fingers, hallway-bathroom explosions, toilet paper, mob inventory, and inventory momentum rules. | [src-dcc-database-floor-1](https://www.dccdatabase.com/wiki/First_Floor/) (corroborated) |
| `evt-f1-crawlers-3594517` | — | `NarrativeEvent:other` | carl / party | The system reports 3,594,517 crawlers remaining on the First Floor. | [src-dcc-database-floor-1](https://www.dccdatabase.com/wiki/First_Floor/) (corroborated) |
| `evt-f1-system-patch` | — | `NarrativeEvent:rule-changed` | carl / party | First Floor rules change: toilet suction and bathroom explosions are resolved; language and cross-language support are added; Feral Rabies is curable and no longer airborne; Blender Fiends move down; Street Preacher becomes a Borough Boss; mob strength levels are adjusted. | [src-dcc-database-floor-1](https://www.dccdatabase.com/wiki/First_Floor/) (corroborated) |
| `evt-f1-puddle-jumper-granted` | Ch. 25 | `SpellGranted` | donut | Donut receives Puddle Jumper from the post-Juicer loot boxes. | [src-bookworm-book-1](https://wiki.bookwormai.app/dungeon-crawler-carl/timeline) (corroborated) |
| `evt-f1-crawlers-2552085` | — | `NarrativeEvent:episode-released` | carl / party | Dungeon Crawler World episode three airs as the system reports 2,552,085 crawlers remaining. | [src-dcc-database-floor-1](https://www.dccdatabase.com/wiki/First_Floor/) (corroborated) |
| `evt-f1-system-patch-late` | — | `NarrativeEvent:rule-changed` | carl / party | A late First Floor patch changes spells and mob power levels and reiterates the warning not to use hallways as bathrooms. | [src-dcc-database-floor-1](https://www.dccdatabase.com/wiki/First_Floor/) (corroborated) |
| `evt-f1-exit` | Ch. 30 | `NarrativeEvent:floor-exited` | carl / party | Carl reaches the stairs and completes the First Floor. | [src-wiki-floor-1-achievements](https://dungeon-crawler-carl.fandom.com/wiki/Floor_1_Achievements) (corroborated) |
| `evt-f1-floor-collapse` | — | `NarrativeEvent:floor-collapsed` | carl / party | The First Floor collapses; 1,292,526 crawlers remain and more than 700,000 die in the collapse. | [src-wiki-first-floor](https://dungeon-crawler-carl.fandom.com/wiki/First_Floor) (corroborated) |

### Floor 2 — Unflagged Candidates (17 events)

| `eventId` | Ch. | Event Type / Kind | Recipient | Summary | Cited Sources |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `evt-f2-early-access` | Ch. 31 | `NarrativeEvent:location-discovered` | carl / party | Early Floor 2 stairwell portal access opens before the formal floor countdown begins. | [src-book-1](https://www.mattdinniman.com/) (confirmed) |
| `evt-f2-entered` | Ch. 31 | `NarrativeEvent:floor-entered` | carl / party | Carl and Donut enter the Second Floor prior to collapse countdown activation. | [src-book-1](https://www.mattdinniman.com/) (confirmed) |
| `evt-f2-countdown-start` | Ch. 31 | `NarrativeEvent:episode-released` | carl / party | The formal 6-day Second Floor collapse countdown activates as Dungeon Crawler World: Earth episode four airs, recapping the final 30 hours of Floor 1. | [src-book-1](https://www.mattdinniman.com/) (confirmed) |
| `evt-f2-cascadia-intro` | — | `NarrativeEvent:rule-changed` | carl / party | Cascadia's introductory announcement activates ratings, follows, and favorites; establishes three-patron limits and future auction rules; and activates the human-born bathroom-violation penalty, which summons a Level 93 Rage Elemental. | [src-wiki-second-floor](https://dungeon-crawler-carl.fandom.com/wiki/Second_Floor) (corroborated) |
| `evt-f2-crawlers-1033992` | — | `NarrativeEvent:other` | carl / party | The system reports 1,033,992 crawlers remaining on the Second Floor. | [src-dcc-database-floor-2](https://www.dccdatabase.com/wiki/Second_Floor/) (corroborated) |
| `evt-f2-episode-5` | — | `NarrativeEvent:episode-released` | carl / party | Dungeon Crawler World episode five airs while Carl, Donut, and the Meadow Lark party camp in a safe room with a Rage Elemental outside; Carl's Jug O' Boom is added to the Dungeon Codex. | [src-dcc-database-floor-2](https://www.dccdatabase.com/wiki/Second_Floor/) (corroborated) |
| `evt-f2-system-patch` | — | `NarrativeEvent:rule-changed` | carl / party | Cascadia's follow-up patch relocates Satan's Lil' Hedgehogs to a deeper floor and establishes that safe rooms close one hour before floor collapse, teleporting remaining occupants outside; it also introduces the safe-room-only Time to Safe Room Closure countdown. | [src-dcc-database-floor-2](https://www.dccdatabase.com/wiki/Second_Floor/) (corroborated) |
| `evt-f2-rage-elemental-defeated` | — | `NarrativeEvent:encounter-resolved` | carl / party | Carl kills a Level 93 Rage Elemental by luring it into a stairwell with the Mother of All Bombs, an oil slick, and Donut's Puddle Jumper; the kill awards no experience. | [src-wiki-second-floor](https://dungeon-crawler-carl.fandom.com/wiki/Second_Floor) (corroborated) |
| `evt-f2-meadow-lark-descended` | — | `NarrativeEvent:floor-exited` | carl / party | The surviving Meadow Lark residents descend safely to the Third Floor. | [src-wiki-second-floor](https://dungeon-crawler-carl.fandom.com/wiki/Second_Floor) (corroborated) |
| `evt-f2-protective-shell-granted` | Ch. 31 | `SpellGranted` | carl | The Enchanted BigBoi Boxers grant Carl Protective Shell. | [src-wiki-carl-floor-2](https://dungeon-crawler-carl.fandom.com/wiki/Carl/Floor_2) (corroborated) |
| `evt-f2-dungeon-book-club` | Ch. 31 | `SpellGranted` | donut | Donut joins the Dungeon Book of the Floor Club and receives Second Chance. | [src-book-1](https://www.mattdinniman.com/) (confirmed) |
| `evt-f2-crawlers-990303` | — | `NarrativeEvent:rule-changed` | carl / party | Cascadia's daily announcement reports 990,303 crawlers remaining; permits Game Guides to explain Third Floor race/class selection; stops non-sapient mobs from disintegrating in stairwells; halves Brindled Vespas and slightly lowers their acid-spit damage; and reduces Brindle Grub pupa advancement to 50% while retaining corpse generation. | [src-dcc-database-floor-2](https://www.dccdatabase.com/wiki/Second_Floor/) (corroborated) |
| `evt-f2-agatha-reappears` | — | `NarrativeEvent:other` | carl / party | Agatha reappears alive at the stairwell. | [src-wiki-second-floor](https://dungeon-crawler-carl.fandom.com/wiki/Second_Floor) (corroborated) |
| `evt-f2-mongo-bonded` | Ch. 47 | `PetBonded` | carl / party | Mongo completes his bond to Donut, receiving the name Mongo and title Royal Steed. | [src-book-1](https://www.mattdinniman.com/) (confirmed) |
| `evt-f2-floor-3-descent` | — | `NarrativeEvent:rule-changed` | carl / party | Crawlers can descend to Floor 3 without the usual six-hour loss. | [src-dcc-database-floor-2](https://www.dccdatabase.com/wiki/Second_Floor/) (corroborated) |
| `evt-f2-exit` | Ch. 47 | `NarrativeEvent:floor-exited` | carl / party | Carl, Donut, and Mongo descend to the Third Floor. | [src-wiki-carl-floor-2](https://dungeon-crawler-carl.fandom.com/wiki/Carl/Floor_2) (corroborated) |
| `evt-f2-collapse` | — | `NarrativeEvent:floor-collapsed` | carl / party | The Second Floor collapses and the human-born bathroom-violation penalty is lifted. | [src-dcc-database-floor-2](https://www.dccdatabase.com/wiki/Second_Floor/) (corroborated) |

### Floor 3 — Unflagged Candidates (20 events)

| `eventId` | Ch. | Event Type / Kind | Recipient | Summary | Cited Sources |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `evt-f3-entered` | Ch. 1 | `NarrativeEvent:floor-entered` | carl / party | Carl, Donut, and Mongo descend into Floor 3. | [src-wiki-third-floor](https://dungeon-crawler-carl.fandom.com/wiki/Third_Floor) (corroborated) |
| `evt-f3-carl-race-class-selected` | Ch. 1 | `RaceClassSelected` | carl / party | Carl selects Primal race and Compensated Anarchist class at the selection terminal. | [src-wiki-carl-f3](https://dungeon-crawler-carl.fandom.com/wiki/Carl/Floor_3) (confirmed) |
| `evt-f3-skill-find-trap-granted` | Ch. 1 | `SkillGranted` | unspecified | Carl receives +5 to Find Trap upon selecting the Compensated Anarchist class. | [src-wiki-find-trap-skill](https://dungeon-crawler-carl.fandom.com/wiki/Find_Trap_Skill) (corroborated) |
| `evt-f3-skill-backfire-granted` | Ch. 1 | `SkillGranted` | unspecified | Carl gains five levels of Backfire upon selecting the Compensated Anarchist class. | [src-wiki-backfire-skill](https://dungeon-crawler-carl.fandom.com/wiki/Backfire_Skill) (corroborated) |
| `evt-f3-show-must-go-on-triggered` | Ch. 4 | `QuestUpdated` | carl / party | The Show Must Go On quest is triggered following the Circus Lemur ambush. | [src-book-2](https://mattdinniman.com/books/carls-doomsday-scenario/) (confirmed) |
| `evt-f3-belly-rubbed-pug-reached` | Ch. 5 | `NarrativeEvent:location-discovered` | carl / party | The party reaches the Belly-Rubbed Pug safe room. | [src-book-2](https://mattdinniman.com/books/carls-doomsday-scenario/) (confirmed) |
| `evt-f3-mordecai-incapacitated-safe-room` | Ch. 5 | `NarrativeEvent:other` | carl / party | Mordecai is present in the Belly-Rubbed Pug safe room but is incapacitated and unable to assist during the circus quest. | [src-parapith-ch-sums](https://parapith.weebly.com/book-summaries/carls-doomsday-scenario) (confirmed) |
| `evt-f3-earth-hobby-potion-carl-consumed` | Ch. 5 | `NarrativeEvent:other` | carl / party | Carl consumes an Earth Hobby Potion in the first safe room and receives the Cesta Punta skill. | [src-abooklovers-summary](https://www.abookloversdigest.com/post/carl-s-doomsday-scenario-dungeon-crawler-carl-2) (corroborated) |
| `evt-f3-skill-cesta-punta-granted` | Ch. 5 | `SkillGranted` | unspecified | Carl acquires the Cesta Punta skill from consuming an Earth Hobby Potion. | [src-abooklovers-summary](https://www.abookloversdigest.com/post/carl-s-doomsday-scenario-dungeon-crawler-carl-2) (corroborated) |
| `evt-f3-earth-hobby-potion-donut-consumed` | Ch. 5 | `NarrativeEvent:other` | carl / party | Princess Donut consumes an Earth Hobby Potion in the first safe room and receives the Scutelliphily skill. | [src-abooklovers-summary](https://www.abookloversdigest.com/post/carl-s-doomsday-scenario-dungeon-crawler-carl-2) (corroborated) |
| `evt-f3-skill-scutelliphily-granted` | Ch. 5 | `SkillGranted` | unspecified | Princess Donut acquires the Scutelliphily skill from consuming an Earth Hobby Potion. | [src-abooklovers-summary](https://www.abookloversdigest.com/post/carl-s-doomsday-scenario-dungeon-crawler-carl-2) (corroborated) |
| `evt-f3-clockwork-triplicate-spell-granted` | Ch. 5 | `SpellGranted` | donut | Donut receives the Clockwork Triplicate Spell as an AI reward. | [src-abooklovers-summary](https://www.abookloversdigest.com/post/carl-s-doomsday-scenario-dungeon-crawler-carl-2) (corroborated) |
| `evt-f3-wisp-armor-spell-granted` | Ch. 11 | `SpellGranted` | carl | Carl uses the Tome of Wisp Armor, gaining the Wisp Armor spell. | [src-parapith-ch-sums](https://parapith.weebly.com/book-summaries/carls-doomsday-scenario) (corroborated) |
| `evt-f3-show-must-go-on-completed` | Ch. 11 | `QuestUpdated` | carl / party | The Show Must Go On completes as the circus disappears, exposing a hidden stairwell. | [src-book-2](https://mattdinniman.com/books/carls-doomsday-scenario/) (confirmed); [src-wiki-carl-f3](https://dungeon-crawler-carl.fandom.com/wiki/Carl/Floor_3) (confirmed) |
| `evt-f3-sex-workers-quest-triggered` | Ch. 17 | `QuestUpdated` | carl / party | Sex Workers Who Fell from the Heavens quest is triggered by discovery of GumGum's corpse. | [src-book-2](https://mattdinniman.com/books/carls-doomsday-scenario/) (confirmed) |
| `evt-f3-sex-workers-quest-completed` | Ch. 24 | `QuestUpdated` | carl / party | Sex Workers Who Fell from the Heavens completes after Remex explains Miss Quill's Final War plot. | [src-book-2](https://mattdinniman.com/books/carls-doomsday-scenario/) (confirmed); [src-wiki-sex-workers-quest](https://dungeon-crawler-carl.fandom.com/wiki/Sex_Workers_Who_Fell_from_the_Heavens_Quest) (corroborated) |
| `evt-f3-fools-who-broke-the-glass` | Ch. 24 | `QuestUpdated` | carl / party | The Final War destabilizes and Fools Who Broke the Glass begins. | [src-book-2](https://mattdinniman.com/books/carls-doomsday-scenario/) (confirmed) |
| `evt-f3-floor-4-transition` | Ch. 25 | `NarrativeEvent:floor-exited` | carl / party | Carl, Donut, Katia, and Mongo descend via the Red Line, Car 20 stairwell to Floor 4. | [src-wiki-third-floor](https://dungeon-crawler-carl.fandom.com/wiki/Third_Floor) (corroborated) |
| `evt-f3-fools-who-broke-the-glass-completed` | Ch. 26 | `QuestUpdated` | carl / party | Fools Who Broke the Glass completes for the surviving crawlers following containment of the overloading Soul Crystal. | [src-book-2](https://mattdinniman.com/books/carls-doomsday-scenario/) (confirmed); [src-wiki-fools-quest](https://dungeon-crawler-carl.fandom.com/wiki/Fools_Who_Broke_the_Glass_Quest) (corroborated) |
| `evt-f3-carl-level-27` | Ch. 26 | `LevelChanged` | carl / party | Carl reaches Level 27 by the end of Floor 3. | [src-wiki-carl-f3](https://dungeon-crawler-carl.fandom.com/wiki/Carl/Floor_3) (confirmed) |

---

## Bucket C — Open Discovery (Missing Carl-Visible System / Admin Notices)

List any major explicit System, Dungeon AI, Cascadia, or Admin HUD notices delivered to Carl on Floors 1–3 (Books 1–2) that do **not** appear in Bucket A or Bucket B above. Exclude personal/chat messages (already covered by Issue #127) and viewer-only broadcasts.

| Proposed ID | Floor / Ch. | Proposed `NotificationKind` | Severity | Summary of Notice Delivered to Carl | Sourced Verbatim Title/Message (if any) | Evidence URLs |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| *(fill in if any)* | | | | | | |
