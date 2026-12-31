import type {
  CatalogAchievement,
  CatalogItem,
  ItemCategory,
  ItemRarity,
  RewardSpec,
  TimelineEvidence,
  TimelineSource,
} from './catalogs.ts';
import type {
  FloorCountdown,
  RawFloorCountdown,
  TimelineCountdown,
} from './countdowns.ts';
import type {
  EventCategory,
  FloorEventBase,
  Party,
  PetBondState,
  PetClassification,
  PetHostility,
  PetOrigin,
  RawFloorEvent,
  SpoilerScope,
  Spell,
  TimelineAchievement,
  TimelineEntitlement,
  TimelineEvent,
  TimelineItem,
} from './events.ts';

export interface PetEquippedItem {
  instanceId?: string;
  name: string;
  slot?: string;
  equippedAtSequence?: number;
}

export interface Pet {
  petId: string;
  name?: string;
  species: string;
  title?: string;
  origin: PetOrigin;
  classification: PetClassification;
  hostility: PetHostility;
  bondState: PetBondState;
  bondHolderCrawlerId?: string;
  acquiredAtSequence: number;
  level?: number;
  deployment?: 'active' | 'contained' | 'stored' | 'unknown';
  condition?: {
    status?: string;
    health?: number;
    maxHealth?: number;
  };
  equippedItems?: PetEquippedItem[];
}
import type {
  QuantityObject,
  RawObservation,
  TimelineObservation,
} from './observations.ts';

export type AttributeName = 'Strength' | 'Dexterity' | 'Constitution' | 'Intelligence' | 'Charisma';
export type CrawlerConditionMetric =
  | 'currentHealth'
  | 'maxHealth'
  | 'currentMana'
  | 'maxMana'
  | 'currentStamina'
  | 'maxStamina';

/**
 * Sequence provenance for fields whose current value was changed by a
 * timeline event. An absent entry means the value still comes from the
 * initial authored state, allowing a sourced observation to supply the
 * displayed telemetry without treating numeric defaults as special.
 */
export interface CrawlerCausalProvenance {
  level?: number;
  xp?: number;
  maxXp?: number;
  availableAttributePoints?: number;
  attributes: Partial<Record<AttributeName, number>>;
  condition: Partial<Record<CrawlerConditionMetric, number>>;
}

export interface TimelineState {
  crawler?: {
    name?: string;
    crawlerNumber?: string | number;
    level?: number | null;
    race?: string;
    class?: string;
    xp?: number;
    maxXp?: number;
    availableAttributePoints?: number;
    attributes?: Partial<Record<AttributeName, number>> | Record<string, number>;
    condition?: Partial<Record<CrawlerConditionMetric, number>> | Record<string, number>;
  };
  inventory?: TimelineItem[];
  achievements?: TimelineAchievement[];
  skills?: Record<string, unknown>[];
  spells?: Spell[];
  party?: Party;
  pets?: Pet[];
  quests?: Record<string, unknown>[];
  entitlements?: TimelineEntitlement[];
  effects?: ActiveEffect[];
  effectStateAuthority?: 'unestablished' | 'established';
  hotlist?: string[];
  broadcast?: {
    viewers?: number;
    viewerDelta?: string;
    followers?: number;
    fameRank?: string;
    sponsorInterest?: boolean;
  };
}

export interface TimelineSnapshot {
  sequence: number;
  state: TimelineState;
  generatedFromEventHash?: string;
}

export interface FloorSegment {
  id: string;
  ordinal: number;
  title: string;
  book?: number;
  bookTitle?: string;
  startSequence: number;
  endSequence: number;
}

export interface CrawlerTimelineDocument {
  schemaVersion: 'crawler-timeline/v1' | 'crawler-timeline/v2';
  timeline: {
    id: string;
    title: string;
    story: {
      id: string;
      title: string;
      spoilerScope?: SpoilerScope;
    };
    createdAt?: string;
    updatedAt?: string;
  };
  floors?: FloorSegment[];
  sources: TimelineSource[];
  initialState: TimelineState;
  events: TimelineEvent[];
  countdowns?: TimelineCountdown[];
  observations?: TimelineObservation[];
  snapshots?: TimelineSnapshot[];
}

export interface FloorHeader {
  id: string;
  ordinal: number;
  title: string;
  book: number;
  bookTitle?: string;
  continuity: 'canonical' | 'adaptation' | 'alternate' | 'unknown';
  coverage: {
    kind: 'complete' | 'curated-critical' | 'curated' | 'partial';
    statement: string;
    completeness: 'complete' | 'partial' | 'seed';
  };
}

export interface CrawlerFloorDocument {
  $schema?: string;
  authoringVersion: 'crawler-floor/v2';
  storyId: string;
  floor: FloorHeader;
  sources: TimelineSource[];
  catalog: {
    items: CatalogItem[];
    achievements: CatalogAchievement[];
  };
  countdowns?: FloorCountdown[];
  events: FloorEventBase[];
}

export interface RawCrawlerFloorDocument extends Omit<CrawlerFloorDocument, 'authoringVersion' | 'countdowns' | 'events'> {
  authoringVersion: 'crawler-floor-raw/v1';
  countdowns?: RawFloorCountdown[];
  events: RawFloorEvent[];
  observations?: RawObservation[];
}

export interface InventoryItem {
  instanceId: string;
  itemId: string;
  name: string;
  icon: string;
  rarity: ItemRarity;
  category: ItemCategory;
  slot?: string;
  quantity: number;
  quantityObject?: QuantityObject;
  maxStack: number | 'NOT SOURCED';
  value: number;
  stats?: Record<string, number>;
  requirements?: Record<string, number | string>;
  description: string;
  durability?: { current: number; max: number };
  acquiredAtSequence: number;
  source: string;
  isLocked?: boolean;
  isEquipped?: boolean;
  owner?: 'carl' | 'donut' | 'party';
}

export type EquippedSlotMap = Record<string, string | null>;

export interface ActiveEffect {
  effectId: string;
  name: string;
  type: 'good' | 'bad' | 'injury' | 'other';
  icon: string;
  durationSeconds: number;
  appliedAtSequence: number;
  description: string;
  statModifiers?: Record<string, number>;
}

export interface Skill {
  skillId: string;
  name: string;
  owner?: 'carl' | 'donut';
  icon?: string;
  rank?: string;
  description?: string;
  cooldown?: string;
  category?: 'combat' | 'utility' | 'passive';
  cost?: string;
  synergies?: string[];
  modifier?: string;
  levelsGained?: number;
}

export interface Quest {
  questId: string;
  title: string;
  urgency: 'URGENT' | 'STANDARD' | 'COMPLETED';
  goals: string[];
  rewards: string;
  status: 'active' | 'completed' | 'failed';
}

export interface Achievement {
  achievementId: string;
  title: string;
  recipient?: 'carl' | 'donut' | 'party';
  description: string;
  rewards: RewardSpec[];
  icon: string;
  unlockedAtSequence: number;
}

export interface ProjectedChatChannel {
  channelId: string;
  kind: import('./events.ts').ChatChannelKind;
  label: string;
  participants: string[];
  direction: 'two-way' | 'one-way';
  ephemeral: boolean;
  unlockedAtSequence: number;
  note?: string;
}

export interface ProjectedMessageEntry {
  messageId: string;
  sequence: number;
  channelId: string;
  channelKind: import('./events.ts').ChatChannelKind;
  sender: string;
  recipients: string[];
  direction: 'two-way' | 'one-way';
  ephemeral: boolean;
  summary: string;
  verbatimTextKnown: boolean;
  verbatimText?: string;
  evidence: TimelineEvidence[];
}

export interface CrawlerState {
  sequence: number;
  occurredAt: string;
  causalProvenance: CrawlerCausalProvenance;
  crawler: {
    name?: string;
    crawlerNumber?: string | number;
    level: number | null;
    race?: string;
    class?: string;
    xp?: number;
    maxXp?: number;
    availableAttributePoints?: number;
    attributes: Partial<Record<AttributeName, number>>;
    permanentAttributeModifiers: Partial<Record<AttributeName, number>>;
    condition: {
      currentHealth: number | null;
      maxHealth: number | null;
      currentMana: number | null;
      maxMana: number | null;
      currentStamina: number | null;
      maxStamina: number | null;
    };
  };
  inventory: InventoryItem[];
  equippedSlots: EquippedSlotMap;
  effects: ActiveEffect[];
  /** Whether source-backed events have established the effect-state timeline. */
  effectStateAuthority?: 'unestablished' | 'established';
  skills: Skill[];
  spells: Spell[];
  party?: Party;
  pets: Pet[];
  messages: {
    channels: ProjectedChatChannel[];
    entries: ProjectedMessageEntry[];
  };
  hotlist: string[]; // skillIds
  quests: Quest[];
  achievements: Achievement[];
  entitlements: TimelineEntitlement[];
  broadcast: {
    viewers?: number;
    viewerDelta?: string;
    followers?: number;
    fameRank?: string;
    sponsorInterest?: boolean;
  };
  leaderboard?: LeaderboardSnapshot;
  sponsorships: SponsorshipRecord[];
  recentLogs: { sequence: number; timestamp: string; message: string; category: EventCategory }[];
}

export interface SponsorshipRecord {
  sponsorshipId: string;
  recipient: import('./events.ts').SponsorshipRecipient;
  slot: 1 | 2 | 3;
  sponsorName: string;
  organization?: string;
  status: import('./events.ts').SponsorshipStatus;
  benefits?: string;
  obligations?: string;
  note?: string;
  updatedAtSequence: number;
}

export interface LeaderboardSnapshot {
  status: 'draft' | 'official';
  label: string;
  entries: import('./events.ts').LeaderboardEntry[];
  publishedAtSequence: number;
  note?: string;
}

export interface Snapshot {
  sequence: number;
  state: CrawlerState;
}

export interface ItemHistoryEntry {
  sequence: number;
  occurredAt: string;
  eventType: string;
  description: string;
}
