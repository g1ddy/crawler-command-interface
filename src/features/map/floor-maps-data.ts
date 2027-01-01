export type MapNodeKind = "entrance" | "safe-room" | "guild" | "boss" | "landmark" | "stairwell";

export interface FloorMapNodeDef {
  id: string;
  label: string;
  kind: MapNodeKind;
  /** Normalized horizontal coordinate (0..100%) on the 16:9 base map image. */
  x: number;
  /** Normalized vertical coordinate (0..100%) on the 16:9 base map image. */
  y: number;
  /** Timeline event ID at which this location becomes discovered in replay. */
  discoveredAtEventId: string;
  note: string;
}

export interface FloorMapRouteDef {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  color: string;
}

export interface FloorMapDefinition {
  floor: number;
  title: string;
  subtitle: string;
  archetypeLabel: string;
  archetypeNote: string;
  perspective: "orthographic" | "isometric";
  imagePath: string;
  imageAlt: string;
  nodes: readonly FloorMapNodeDef[];
  routes: readonly FloorMapRouteDef[];
}

export const FLOOR_MAP_DEFINITIONS: readonly FloorMapDefinition[] = [
  {
    floor: 1,
    title: "Floor 1 · Subterranean Tutorial Sector",
    subtitle: "75,000 exits · 5-day collapse timer",
    archetypeLabel: "REPRESENTATIVE SECTOR SCHEMATIC",
    archetypeNote:
      "Floor 1 is a procedural corridor maze with 75,000 exits. Pins map Carl's sourced Floor 1 encounters onto a representative tactical sector rather than a fixed global layout.",
    perspective: "orthographic",
    imagePath: "maps/floor-1.jpg",
    imageAlt:
      "Top-down dark tactical dungeon schematic for Floor 1 showing corridor grids, glowing green safe rooms, an octagonal gold tutorial guild, and four red boss vaults with cyan spiral stairwells.",
    nodes: [
      {
        id: "f1-entrance",
        label: "Dungeon Entrance Staircase",
        kind: "entrance",
        x: 28.8,
        y: 11.5,
        discoveredAtEventId: "evt-f1-entered",
        note: "Carl and Princess Donut descend from the surface as crawlers #4,122 and #4,119.",
      },
      {
        id: "f1-tutorial-guild",
        label: "Mordecai's Tutorial Guild",
        kind: "guild",
        x: 33.2,
        y: 49.6,
        discoveredAtEventId: "evt-f1-achievement-entered-a-guildhall",
        note: "Octagonal Tutorial Guild hall where Mordecai introduces Carl and Donut to dungeon rules and core HUD menus.",
      },
      {
        id: "f1-hoarder-lair",
        label: "The Hoarder's Boss Vault",
        kind: "boss",
        x: 33.2,
        y: 30.8,
        discoveredAtEventId: "evt-f1-royal-court-hoarder",
        note: "Neighborhood Boss vault where the Royal Court defeats the Hoarder and Carl loots the Shade Gnoll Kneepads.",
      },
      {
        id: "f1-safe-room",
        label: "Sector Safe Room",
        kind: "safe-room",
        x: 39.6,
        y: 34.6,
        discoveredAtEventId: "evt-f1-floor-2-stairs",
        note: "Safe Room shelter during Cascadia's Floor 2 stairwell population announcement.",
      },
      {
        id: "f1-meadow-lark",
        label: "Meadow Lark Rendezvous",
        kind: "landmark",
        x: 26.6,
        y: 58.0,
        discoveredAtEventId: "evt-f1-meadow-lark",
        note: "Safe Room where the Royal Court meets the Meadow Lark retirement-home crawler party.",
      },
      {
        id: "f1-ball-of-swine",
        label: "Ball of Swine Boss Vault",
        kind: "boss",
        x: 33.2,
        y: 78.4,
        discoveredAtEventId: "evt-f1-ball-of-swine",
        note: "Borough Boss chamber where the Royal Court, Meadow Lark, and Agatha defeat the Ball of Swine.",
      },
      {
        id: "f1-floor-2-stairs",
        label: "Floor 2 Descent Stairwell",
        kind: "stairwell",
        x: 66.0,
        y: 74.2,
        discoveredAtEventId: "evt-f1-exit",
        note: "Cleared stairwell vault used by Carl and Donut to descend to the Second Floor.",
      },
    ],
    routes: [
      { id: "r-f1-1", fromNodeId: "f1-entrance", toNodeId: "f1-tutorial-guild", color: "#38bdf8" },
      { id: "r-f1-2", fromNodeId: "f1-tutorial-guild", toNodeId: "f1-hoarder-lair", color: "#f97316" },
      { id: "r-f1-3", fromNodeId: "f1-hoarder-lair", toNodeId: "f1-safe-room", color: "#34d399" },
      { id: "r-f1-4", fromNodeId: "f1-safe-room", toNodeId: "f1-meadow-lark", color: "#34d399" },
      { id: "r-f1-5", fromNodeId: "f1-meadow-lark", toNodeId: "f1-ball-of-swine", color: "#ef4444" },
      { id: "r-f1-6", fromNodeId: "f1-ball-of-swine", toNodeId: "f1-floor-2-stairs", color: "#38bdf8" },
    ],
  },
  {
    floor: 2,
    title: "Floor 2 · The Second Floor Sector",
    subtitle: "37,500 exits · 6-day collapse timer",
    archetypeLabel: "REPRESENTATIVE SECTOR SCHEMATIC",
    archetypeNote:
      "Floor 2 shares Floor 1's modular corridor architecture with half as many stairwells (37,500). Pins plot sourced Floor 2 shelters, boss fights, and reward rooms on a representative sector.",
    perspective: "orthographic",
    imagePath: "maps/floor-2.jpg",
    imageAlt:
      "Top-down dark tactical dungeon schematic for Floor 2 showing denser winding corridors, hazard pockets, green safe rooms, a glowing golden central encounter reticle, diamond reward chambers, and three red boss stairwells.",
    nodes: [
      {
        id: "f2-arrival",
        label: "Floor 2 Arrival Sector",
        kind: "entrance",
        x: 23.2,
        y: 17.5,
        discoveredAtEventId: "evt-f2-entered",
        note: "Carl and Donut enter the Second Floor via early stairwell portal access before the 6-day countdown begins.",
      },
      {
        id: "f2-safe-room-siege",
        label: "Safe Room Siege (Episode 5)",
        kind: "safe-room",
        x: 55.2,
        y: 28.2,
        discoveredAtEventId: "evt-f2-episode-5",
        note: "Safe room where Carl, Donut, and Meadow Lark shelter while a Level 93 Rage Elemental prowls outside.",
      },
      {
        id: "f2-rage-elemental",
        label: "Rage Elemental Trap Zone",
        kind: "boss",
        x: 49.2,
        y: 50.2,
        discoveredAtEventId: "evt-f2-rage-elemental-defeated",
        note: "Kill zone where Carl lures the Level 93 Rage Elemental into the Mother of All Bombs, oil slick, and Puddle Jumper.",
      },
      {
        id: "f2-zev-safe-room",
        label: "Emergency Safe Room (Zev Alert)",
        kind: "safe-room",
        x: 62.6,
        y: 50.2,
        discoveredAtEventId: "evt-f2-msg-zev-rage-elemental-warning",
        note: "Safe room reached after Zev's urgent PR admin chat warning ahead of an approaching Rage Elemental.",
      },
      {
        id: "f2-pet-reward-room",
        label: "Kobold Pet Reward Room",
        kind: "landmark",
        x: 62.6,
        y: 15.5,
        discoveredAtEventId: "evt-f2-mongo-acquired",
        note: "Reward chamber where Princess Donut claims Mongo (mongoliensis pet-class mob) in Book 1, Chapter 46.",
      },
      {
        id: "f2-floor-3-stairs",
        label: "Floor 3 Descent Stairwell",
        kind: "stairwell",
        x: 71.4,
        y: 71.8,
        discoveredAtEventId: "evt-f2-exit",
        note: "Stairwell vault where Carl, Donut, and newly bonded Mongo descend to the Over City.",
      },
    ],
    routes: [
      { id: "r-f2-1", fromNodeId: "f2-arrival", toNodeId: "f2-safe-room-siege", color: "#34d399" },
      { id: "r-f2-2", fromNodeId: "f2-safe-room-siege", toNodeId: "f2-rage-elemental", color: "#ef4444" },
      { id: "r-f2-3", fromNodeId: "f2-rage-elemental", toNodeId: "f2-zev-safe-room", color: "#34d399" },
      { id: "r-f2-4", fromNodeId: "f2-zev-safe-room", toNodeId: "f2-pet-reward-room", color: "#fbbf24" },
      { id: "r-f2-5", fromNodeId: "f2-pet-reward-room", toNodeId: "f2-floor-3-stairs", color: "#38bdf8" },
    ],
  },
  {
    floor: 3,
    title: "Floor 3 · The Over City",
    subtitle: "18,750 exits · 8-day collapse timer · Volcano Layer 1",
    archetypeLabel: "VOLCANIC CRATER · OVER CITY",
    archetypeNote:
      "First interconnected Volcano / Scolopendra Lair level (~300,000 km²): walled medieval settlements rising above fog-choked ruined urban blocks inside a massive volcanic crater.",
    perspective: "isometric",
    imagePath: "maps/floor-3.jpg",
    imageAlt:
      "Steep 3/4 isometric cutaway relief of Floor 3 The Over City inside a volcanic crater, showing walled medieval settlements with glowing blue soul-crystal beacons, fog-draped city ruins, and cyan circular stairwell plazas.",
    nodes: [
      {
        id: "f3-starter-village",
        label: "Starter Village",
        kind: "entrance",
        x: 24.2,
        y: 50.2,
        discoveredAtEventId: "evt-f3-over-city-entered",
        note: "Initial walled Over City settlement where the party learns of the engineered NPCs and Volcano storyline.",
      },
      {
        id: "f3-belly-rubbed-pug",
        label: "The Belly-Rubbed Pug Safe Room",
        kind: "safe-room",
        x: 34.4,
        y: 65.4,
        discoveredAtEventId: "evt-f3-belly-rubbed-pug-reached",
        note: "Renaissance-style inn safe room where Mordecai is incapacitated and Carl & Donut drink Earth Hobby Potions.",
      },
      {
        id: "f3-grimaldi-circus",
        label: "Grimaldi's Circus Grounds",
        kind: "boss",
        x: 37.8,
        y: 38.2,
        discoveredAtEventId: "evt-f3-show-must-go-on-completed",
        note: "Quest clearing where The Show Must Go On completes, vanishing the circus and exposing a hidden stairwell.",
      },
      {
        id: "f3-skyfowl-settlement",
        label: "Medium Skyfowl Settlement",
        kind: "guild",
        x: 50.0,
        y: 49.6,
        discoveredAtEventId: "evt-f3-medium-skyfowl-settlement-reached",
        note: "Central walled medieval settlement reached in Book 2, Chapter 14.",
      },
      {
        id: "f3-desperado-club",
        label: "Desperado Club (Silk Road)",
        kind: "landmark",
        x: 66.8,
        y: 33.0,
        discoveredAtEventId: "evt-f3-desperado-club-reached",
        note: "Crawler-only nightclub hub reached along the Silk Road in Book 2, Chapter 16.",
      },
      {
        id: "f3-magistrate-office",
        label: "Miss Quill's Magistrate Office",
        kind: "boss",
        x: 50.0,
        y: 24.8,
        discoveredAtEventId: "evt-f3-magistrate-office-destroyed",
        note: "Site of Carl's explosive detonation destroying the Magistrate's office in Book 2, Chapter 22.",
      },
      {
        id: "f3-floor-4-stairs",
        label: "Red Line Car 20 Stairwell",
        kind: "stairwell",
        x: 62.2,
        y: 63.4,
        discoveredAtEventId: "evt-f3-floor-4-transition",
        note: "Stairwell plaza where Carl, Donut, Katia, and Mongo descend into Floor 4 (The Iron Tangle).",
      },
    ],
    routes: [
      { id: "r-f3-1", fromNodeId: "f3-starter-village", toNodeId: "f3-belly-rubbed-pug", color: "#34d399" },
      { id: "r-f3-2", fromNodeId: "f3-belly-rubbed-pug", toNodeId: "f3-grimaldi-circus", color: "#f97316" },
      { id: "r-f3-3", fromNodeId: "f3-grimaldi-circus", toNodeId: "f3-skyfowl-settlement", color: "#38bdf8" },
      { id: "r-f3-4", fromNodeId: "f3-skyfowl-settlement", toNodeId: "f3-desperado-club", color: "#fbbf24" },
      { id: "r-f3-5", fromNodeId: "f3-desperado-club", toNodeId: "f3-magistrate-office", color: "#ef4444" },
      { id: "r-f3-6", fromNodeId: "f3-magistrate-office", toNodeId: "f3-floor-4-stairs", color: "#38bdf8" },
    ],
  },
  {
    floor: 4,
    title: "Floor 4 · The Iron Tangle",
    subtitle: "9,375 exits · 10-day collapse timer · Subterranean Rail Network",
    archetypeLabel: "TRANSIT TOPOLOGY · THE IRON TANGLE",
    archetypeNote:
      "Non-Euclidean subterranean rail network of 26 colored subway lines converging on the flaming Abyss (Station 436), bisected by the Nightmare Express figure-eight loop.",
    perspective: "orthographic",
    imagePath: "maps/floor-4.jpg",
    imageAlt:
      "Top-down dark multi-colored subterranean metro schematic for Floor 4 The Iron Tangle with outer perimeter trainyards, diamond transfer stations, glowing orange figure-eight Nightmare Express loop, and blazing central Abyss pit.",
    nodes: [
      {
        id: "f4-station-83",
        label: "Red Line · Station 83 Safe Room",
        kind: "safe-room",
        x: 20.5,
        y: 50.0,
        discoveredAtEventId: "evt-f4-entered",
        note: "Prime-numbered mob-free transfer station on the Red Line where the party shelters after arriving on Floor 4.",
      },
      {
        id: "f4-royal-palace",
        label: "Royal Palace of Princess Donut",
        kind: "guild",
        x: 15.0,
        y: 43.2,
        discoveredAtEventId: "evt-f4-royal-palace-merged",
        note: "Merged Level-5 Personal Space housing Mordecai's Manager room and Carl's Enhanced Crafting Studio.",
      },
      {
        id: "f4-nightmare-express",
        label: "Nightmare Express Loop",
        kind: "boss",
        x: 34.0,
        y: 33.0,
        discoveredAtEventId: "evt-f4-spine-002",
        note: "Iconic figure-eight heavy steam loop where Carl befriends Fire Brandy and later stages the climax derailment.",
      },
      {
        id: "f4-station-24",
        label: "Station 24 & Vermillion Line",
        kind: "landmark",
        x: 61.5,
        y: 20.5,
        discoveredAtEventId: "evt-f4-spine-003",
        note: "Low-numbered stairwell junction and Vermillion Line ambush where Katia kills #2-ranked Hekla.",
      },
      {
        id: "f4-station-75",
        label: "Interdiction Station #75",
        kind: "landmark",
        x: 79.8,
        y: 50.0,
        discoveredAtEventId: "evt-f4-dwarven-batteries-crafted",
        note: "Hobgoblin repair yard, gnoll armory, and Growler Gary's tavern where Carl charges 12 Dwarven Batteries.",
      },
      {
        id: "f4-abyss",
        label: "The Abyss (Station 436)",
        kind: "boss",
        x: 50.0,
        y: 50.0,
        discoveredAtEventId: "evt-f4-spine-004",
        note: "Mile-wide flaming chasm where Carl diverts War God Grull and the explosives-packed Nightmare Express.",
      },
      {
        id: "f4-station-36",
        label: "Station 36 Descent Stairwell",
        kind: "stairwell",
        x: 42.5,
        y: 78.2,
        discoveredAtEventId: "evt-f4-descended",
        note: "Cleared low-numbered stairwell station used by Carl, Donut, Katia, and Mongo to descend to Floor 5.",
      },
    ],
    routes: [
      { id: "r-f4-1", fromNodeId: "f4-station-83", toNodeId: "f4-royal-palace", color: "#34d399" },
      { id: "r-f4-2", fromNodeId: "f4-station-83", toNodeId: "f4-nightmare-express", color: "#f97316" },
      { id: "r-f4-3", fromNodeId: "f4-nightmare-express", toNodeId: "f4-station-24", color: "#ef4444" },
      { id: "r-f4-4", fromNodeId: "f4-station-24", toNodeId: "f4-station-75", color: "#38bdf8" },
      { id: "r-f4-5", fromNodeId: "f4-station-75", toNodeId: "f4-abyss", color: "#f97316" },
      { id: "r-f4-6", fromNodeId: "f4-abyss", toNodeId: "f4-station-36", color: "#38bdf8" },
    ],
  },
  {
    floor: 5,
    title: "Floor 5 · The Bubbles (Bubble #543)",
    subtitle: "4,688 exits · 14-day collapse timer · 1,172 Geodesic Domes",
    archetypeLabel: "QUAD-BIOME DOME · BUBBLE #543",
    archetypeNote:
      "Cutaway of Bubble #543 showing its four elemental quadrants (Air, Water, Land, Subterranean) that must all be conquered to pop the dome and unlock the stairwells.",
    perspective: "isometric",
    imagePath: "maps/floor-5.jpg",
    imageAlt:
      "Steep 3/4 isometric cutaway of geodesic dome Bubble #543 on Floor 5 showing the hovering Air Quadrant airship, central spire settlement, submerged Water Quadrant submarine, Desert Land Quadrant fortress, and underground Necropolis catacombs.",
    nodes: [
      {
        id: "f5-central-spire",
        label: "Central Spire & City Hall",
        kind: "entrance",
        x: 50.0,
        y: 38.5,
        discoveredAtEventId: "evt-f5-entered",
        note: "Air Quadrant arrival settlement atop the central spire inside Bubble #543.",
      },
      {
        id: "f5-water-quadrant",
        label: "Water Quadrant · Submarine Citadel",
        kind: "boss",
        x: 34.8,
        y: 54.0,
        discoveredAtEventId: "evt-f5-f5-qst-002",
        note: "Submerged Water Quadrant castle liberated by Chris in Book 4, Chapter 9 (Quadrant Conquest Stage 2).",
      },
      {
        id: "f5-air-quadrant",
        label: "Air Quadrant · Dirigible Airship Castle",
        kind: "boss",
        x: 50.0,
        y: 23.0,
        discoveredAtEventId: "evt-f5-f5-qst-003",
        note: "Hovering Dirigible Gnome airship fortress liberated by Carl and Donut in Book 4, Chapter 16 (Stage 3).",
      },
      {
        id: "f5-land-quadrant",
        label: "Land Quadrant · Ghazi's Sandcastle",
        kind: "boss",
        x: 56.5,
        y: 51.0,
        discoveredAtEventId: "evt-f5-f5-qst-004",
        note: "Desert fortress where Carl recovers Samantha and conquers the Land Quadrant in Book 4, Chapter 22 (Stage 4).",
      },
      {
        id: "f5-necropolis",
        label: "Subterranean · Necropolis of Anser",
        kind: "boss",
        x: 45.2,
        y: 74.5,
        discoveredAtEventId: "evt-f5-f5-qst-005",
        note: "Underground catacombs conquered in Book 4, Chapter 29 to complete Bubble #543 Quadrant Conquest.",
      },
      {
        id: "f5-descent-stairwell",
        label: "Bubble #543 Descent Stairwell",
        kind: "stairwell",
        x: 50.0,
        y: 86.2,
        discoveredAtEventId: "evt-f5-descended",
        note: "Unlocked descent portal used by the Royal Court once Bubble #543 pops in Book 4, Chapter 34.",
      },
    ],
    routes: [
      { id: "r-f5-1", fromNodeId: "f5-central-spire", toNodeId: "f5-water-quadrant", color: "#38bdf8" },
      { id: "r-f5-2", fromNodeId: "f5-central-spire", toNodeId: "f5-air-quadrant", color: "#fbbf24" },
      { id: "r-f5-3", fromNodeId: "f5-central-spire", toNodeId: "f5-land-quadrant", color: "#f97316" },
      { id: "r-f5-4", fromNodeId: "f5-land-quadrant", toNodeId: "f5-necropolis", color: "#a855f7" },
      { id: "r-f5-5", fromNodeId: "f5-necropolis", toNodeId: "f5-descent-stairwell", color: "#38bdf8" },
    ],
  },
  {
    floor: 6,
    title: "Floor 6 · The Hunting Grounds",
    subtitle: "2,344 exits · Volcano Layer 2 · Main River Basin",
    archetypeLabel: "VOLCANIC BASIN · THE HUNTING GROUNDS",
    archetypeNote:
      "Second interconnected Volcano / Scolopendra Lair level featuring the ~500 km Main River, walled hunter city Zockau, Gehenna Bramble blood bars, and the Butcher's Masquerade palace.",
    perspective: "isometric",
    imagePath: "maps/floor-6.jpg",
    imageAlt:
      "Steep 3/4 isometric cutaway of Floor 6 The Hunting Grounds inside a volcanic basin with a winding central river, walled island city, glowing purple northern fortress, red bramble barriers, volcanic lava fields, golden hunting towns, and white Masquerade castle.",
    nodes: [
      {
        id: "f6-zockau",
        label: "Zockau · Main River Island City",
        kind: "entrance",
        x: 52.0,
        y: 50.5,
        discoveredAtEventId: "evt-f6-entered",
        note: "Central walled river-island city where off-world Hunters are confined for the first 30 hours.",
      },
      {
        id: "f6-early-stairwell",
        label: "NW Stairwell Station (I Wanna Go Home!)",
        kind: "stairwell",
        x: 28.0,
        y: 34.2,
        discoveredAtEventId: "evt-f6-f6-ach-001",
        note: "Stairwell station reached by Carl within the first 30 hours in Book 5, Chapter 4.",
      },
      {
        id: "f6-safehome-yolanda",
        label: "Safehome Yolanda Guild Hall",
        kind: "guild",
        x: 22.5,
        y: 42.0,
        discoveredAtEventId: "evt-f6-royal-court-joins-guild",
        note: "Allied crawler guild headquarters founded by Imani and joined by the Royal Court in Book 5, Chapter 21.",
      },
      {
        id: "f6-crawlcon",
        label: "CrawlCon Hologram Arena",
        kind: "landmark",
        x: 77.5,
        y: 41.5,
        discoveredAtEventId: "evt-f6-broadcast-crawlcon-panel",
        note: "Convention hub where Carl appears on a 4-hour hologram panel and learns The Plenty is his new Slot 1 sponsor.",
      },
      {
        id: "f6-creeping-apocalypse",
        label: "Northern Castle · Creeping Apocalypse Dawn",
        kind: "boss",
        x: 40.2,
        y: 15.8,
        discoveredAtEventId: "evt-f6-f6-qst-007",
        note: "Northern fortress sector where Miriam Dom's sunrise death triggers The Creeping Apocalypse and Blood Bars.",
      },
      {
        id: "f6-masquerade-palace",
        label: "The Butcher's Masquerade Palace",
        kind: "boss",
        x: 77.2,
        y: 74.5,
        discoveredAtEventId: "evt-f6-masquerade-start",
        note: "White castle hosting the Top-50 Butcher's Masquerade climax, Queen Imogen, and Signet's peace-seal shatter.",
      },
      {
        id: "f6-descent-stairwell",
        label: "Floor 7 Early Descent Stairwell",
        kind: "stairwell",
        x: 49.5,
        y: 81.2,
        discoveredAtEventId: "evt-f6-descended",
        note: "Stairwell plaza where Prepotente's merged party descends early to Floor 7 in Book 5, Chapter 77.",
      },
    ],
    routes: [
      { id: "r-f6-1", fromNodeId: "f6-zockau", toNodeId: "f6-early-stairwell", color: "#38bdf8" },
      { id: "r-f6-2", fromNodeId: "f6-early-stairwell", toNodeId: "f6-safehome-yolanda", color: "#fbbf24" },
      { id: "r-f6-3", fromNodeId: "f6-zockau", toNodeId: "f6-crawlcon", color: "#fbbf24" },
      { id: "r-f6-4", fromNodeId: "f6-zockau", toNodeId: "f6-creeping-apocalypse", color: "#a855f7" },
      { id: "r-f6-5", fromNodeId: "f6-crawlcon", toNodeId: "f6-masquerade-palace", color: "#ef4444" },
      { id: "r-f6-6", fromNodeId: "f6-masquerade-palace", toNodeId: "f6-descent-stairwell", color: "#38bdf8" },
    ],
  },
  {
    floor: 7,
    title: "Floor 7 · The Great Race",
    subtitle: "1,172 exit portals · ~10-minute runtime · Helical Pod Column",
    archetypeLabel: "HELICAL RACE CORE · THE GREAT RACE",
    archetypeNote:
      "Rushed Valtay-funded Kiznet tube labyrinth wrapped around a vertical column of 1,172 exit portals, shattered from the Pole Position Chamber via Prepotente's Prince Rupert's drop exploit.",
    perspective: "isometric",
    imagePath: "maps/floor-7.jpg",
    imageAlt:
      "Steep 3/4 isometric cutaway of Floor 7 The Great Race showing stacked launch pods coiling around a glowing golden vertical column of exit portals, outer no-backtrack tubes, and a shattering crystal fracture point.",
    nodes: [
      {
        id: "f7-stacked-pods",
        label: "Stacked Launch Pods (Corkscrew Shaft)",
        kind: "entrance",
        x: 41.2,
        y: 31.5,
        discoveredAtEventId: "evt-f7-entered",
        note: "38,532 surviving crawlers arrive inside stacked pods coiled around the central vertical exit shaft.",
      },
      {
        id: "f7-pole-position",
        label: "Pole Position Chamber (Pod Lockout)",
        kind: "safe-room",
        x: 50.0,
        y: 24.0,
        discoveredAtEventId: "evt-f7-chat-pod-lockout",
        note: "Starting pod purchased by Prepotente on Floor 6; chat and spellcasting are locked out while Donut selects Viper Queen.",
      },
      {
        id: "f7-tube-labyrinth",
        label: "Kiznet No-Backtrack Tube Labyrinth",
        kind: "landmark",
        x: 24.8,
        y: 24.5,
        discoveredAtEventId: "evt-f7-rule-great-race",
        note: "Hundreds-of-kilometers one-way racecourse engineered by Borant and Valtay, never run due to Prepotente's exploit.",
      },
      {
        id: "f7-fracture-point",
        label: "Prince Rupert's Drop Fracture Point",
        kind: "boss",
        x: 56.8,
        y: 42.5,
        discoveredAtEventId: "evt-f7-rule-prepotente-exploit",
        note: "Tension flaw exploited by Prepotente with two Apothecary sponsor tools, shattering the entire floor into fine dust.",
      },
      {
        id: "f7-exit-column",
        label: "Central Column · 1,172 Floor 8 Portals",
        kind: "stairwell",
        x: 50.0,
        y: 74.5,
        discoveredAtEventId: "evt-f7-collapsed",
        note: "Glowing golden vertical column of exit portals pulling all 38,532 crawlers directly into Floor 8.",
      },
    ],
    routes: [
      { id: "r-f7-1", fromNodeId: "f7-stacked-pods", toNodeId: "f7-pole-position", color: "#38bdf8" },
      { id: "r-f7-2", fromNodeId: "f7-pole-position", toNodeId: "f7-tube-labyrinth", color: "#94a3b8" },
      { id: "r-f7-3", fromNodeId: "f7-pole-position", toNodeId: "f7-fracture-point", color: "#fbbf24" },
      { id: "r-f7-4", fromNodeId: "f7-fracture-point", toNodeId: "f7-exit-column", color: "#38bdf8" },
    ],
  },
  {
    floor: 8,
    title: "Floor 8 · The Ghosts of Earth",
    subtitle: "586 exits · Recreated Earth Simulation · Deckmaster Zones",
    archetypeLabel: "PLANETARY SIMULATION · RECREATED EARTH",
    archetypeNote:
      "Planetary memory simulation of Earth with active Deckmaster / T'Ghee Card regions (e.g., Havana, Florida, California, Europe, East Asia). Pre-staged for Floor 8 timeline ingestion.",
    perspective: "orthographic",
    imagePath: "maps/floor-8.jpg",
    imageAlt:
      "Top-down dark tactical world map of recreated Earth for Floor 8 showing muted slate continents and glowing cyan regional encounter circles.",
    nodes: [],
    routes: [],
  },
  {
    floor: 9,
    title: "Floor 9 · Faction Wars (Larracos)",
    subtitle: "293 exits · 30-day collapse timer · Volcano Layer 3",
    archetypeLabel: "SIEGE WARZONE · LARRACOS",
    archetypeNote:
      "Third interconnected Volcano / Scolopendra Lair level featuring the inverted-cone fortress city of Larracos surrounded by nine radial Faction Wars army camps. Pre-staged for Floor 9 timeline ingestion.",
    perspective: "orthographic",
    imagePath: "maps/floor-9.jpg",
    imageAlt:
      "Top-down dark tactical siege schematic for Floor 9 Larracos showing nine radial walled faction camps surrounding a deep terraced inverted-cone chasm fed by a glowing blue river.",
    nodes: [],
    routes: [],
  },
];

export function getFloorMapDefinition(floor: number): FloorMapDefinition | undefined {
  return FLOOR_MAP_DEFINITIONS.find((def) => def.floor === floor);
}
