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
];

export function getFloorMapDefinition(floor: number): FloorMapDefinition | undefined {
  return FLOOR_MAP_DEFINITIONS.find((def) => def.floor === floor);
}
